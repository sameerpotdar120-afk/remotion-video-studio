# सिकंदर और भारत: GPT image prompts (scenes 11–82)

85 images: 6 new character references, 77 images scene by scene, and 2 redos of intro images that
came back wrong. The intro's 22 images (R1–R5 and the rest) are reused; the table below says where. The Veo clips
are in `prompts_veo.md`. A plain-text copy of these prompts, one after another, is `prompts_gpt.txt`. Scene numbers
match `scenes.md`.

## How to generate (read once)

- **Paste each prompt on its own, whole.** Every prompt carries its full style, format, camera, light, colour grade,
  period details, anatomy rules and "do not include" list, so nothing depends on earlier messages. Long prompts are
  on purpose: everything the model is not told, it invents, and that is where the hallucinations came from.
- **References first.** Make R6–R11 before anything that says "ATTACH R6…". When a prompt says ATTACH, attach those
  exact image files in the same message. For R1–R5 use the files you already made.
- **Check every image before you keep it.** Each prompt has a "Check before you accept" list under it. Zoom in and
  go through it. The traps that hit the intro:
  - **Elephants:** count the tusks (exactly two). The first E02 had four. One trunk, no howdah or tower.
  - **Horses:** four legs each, no stirrups, no saddle frame, no horseshoes.
  - **Hands:** five fingers, and weapons held in a hand, not stuck to the body.
  - **Wrong period:** Roman armour on Macedonians, medieval swords and hilts (the first G03), Mughal or Rajput looks on
    Indians of 326 BC, domes or pointed arches anywhere.
  - **Writing:** fake letters on banners, shields, scrolls, maps or walls.
  - **Faces:** the same face copied across a crowd; the wrong age; Philip's blind eye on the wrong side.
  - **Cut-outs:** the background must be flat grey with nothing cut off at the edges.
  - **Light:** it must come from the side the prompt says, or the layers of one shot won't match.
- **Fixing a near miss:** reply in the same chat with "Same image, change only this: …" (for example "Same image,
  change only this: the elephant must have exactly two tusks"). Start a new chat if it gets worse.
- **Size:** the largest GPT gives. 16:9 landscape unless the prompt says portrait. I upscale to 4K.
- **Names:** save each file by its code (R6.png, 01.png … 77.png, E02.png, G03.png) and send them in batches by chapter.
  Every image is labelled "AI illustration" on screen. They stay out of git (the repo is public).

## Intro images reused (no new prompt needed)

| Code | Image | Used again in scenes |
|---|---|---|
| R1 | Alexander reference | attached to 17, 24, 57, 58, 66 |
| R2 | Porus reference | attached to 42, 48, 51, 54, 56 |
| R3 | Darius reference | attached to 27, 35 |
| R4 | Chandragupta reference | attached to 71, 73, 74 |
| R5 | Seleucus reference | attached to 74 |
| A01 | Alexander at 30 | 31, 36, 40, 43, 47, 59, 73 (name card, medallion) |
| D01 | Darius | 31, 32, 36, 37, 39, 57 (versus split) |
| P01 | Porus | 46, 47, 48, 53, 57, 59, 81 |
| S01 / C01 | Seleucus / Chandragupta | 74, 77 (versus card), 78 |
| E01 | war elephant, side | 48, 54, 63 (tokens and icon rows), attached to 51, 54 |
| F01a–c | Malli fort, the leap, the arrow | 69 |
| B01a–c | Beas camp, soldiers, Alexander | 64, 65 (with 60) |
| G01 | papyrus | every source card (Arrian, Plutarch, Diodorus, Curtius, Strabo, Megasthenes) and Darius's letter (33) |
| G02 | clay seal | 78 (stamp on 'समझौता') |
| K01 | notebook | 81 (the close, 'अगली बार') |

**Scenes with no new image:** 11–14, 20, 24, 30, 32, 40, 43, 47, 49, 53, 60, 62, 63, 68, 70, 72, 73, 80–82. They are
built from the map in code, from reused images, or from Veo clips.

---

## Character references (generate first; not shown on screen)

### R6 · Philip II of Macedon: reference sheet

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one character reference sheet, 16:9 landscape, the largest size available: four views: (1) head and shoulders, three-quarter view facing right, at age 27; (2) head and shoulders, front view, at age 40; (3) head and shoulders, three-quarter view facing left, at age 40; (4) full body standing, three-quarter view, at age 40, side by side in one row, each view separate (not overlapping), all on one plain, flat light-grey studio backdrop (about #C0C0C0) with no gradient, no floor line, no text and no labels. The same person, the same face and the same proportions in every view.

SUBJECT: Philip II, king of Macedon, father of Alexander. An original face, not resembling any actor, celebrity, statue or famous painting. Strongly built, broad-chested, of medium height, with a thick neck and powerful forearms; tanned, weathered olive skin; dark-brown curly hair cut short; a full, short dark-brown beard trimmed close to the jaw, with grey at the chin by age 40; heavy brows, a broad nose, a hard, shrewd, commanding look. At 27 (view 1) both eyes are healthy and there is no scar. From age 40 (views 2–4) his RIGHT eye is blind from an old arrow wound: a pale vertical scar runs through the right eyebrow and down across the right eyelid, the lid half-closed over a clouded eye; the LEFT eye is normal. Clothes, the same in every view: a white wool chiton to the knee, a deep purple wool cloak (chlamys) pinned at the right shoulder with a round gold brooch, leather sandal-boots laced to mid-calf; in the full-body view a sword in a scabbard on a shoulder strap. In the full-body view he stands with his weight slightly on his left leg (an old wound in the right leg).

CAMERA AND COMPOSITION: Each head-and-shoulders view framed the same size, eyes at the same height across the sheet; 85 mm portrait-lens look, camera at eye level. Full-body view: 50 mm look, camera at waist height.

LIGHTING: Soft warm key light from the LEFT, gentle fill from the right, the same in every view.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no crown, no laurel wreath, no Roman toga, no armour in these views, no eye patch; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Four separate views; the face is the same man in all four.
- View 1 (age 27): both eyes normal, no scar. Views 2–4 (age 40): the RIGHT eye blind with a vertical scar; the left eye normal. Not the other way round.
- Short beard in every view; no crown, no eye patch.
- Hands with five fingers; sandal-boots, not shoes.

*Use:* Reference only (not shown). Attach to 04, 12 and 19.

### R7 · Alexander as a boy (12–13): reference sheet

```
ATTACH: R1. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one character reference sheet, 16:9 landscape, the largest size available: four views: (1) head and shoulders, front view; (2) head and shoulders, three-quarter view facing right; (3) full body standing, front three-quarter view; (4) full body walking, side view facing right, side by side in one row, each view separate (not overlapping), all on one plain, flat light-grey studio backdrop (about #C0C0C0) with no gradient, no floor line, no text and no labels. The same person, the same face and the same proportions in every view.

SUBJECT: The same person as in R1 (Alexander), but as a boy of 12: the same face shape, the same intense deep-set eyes and the same hair, younger and softer. A slim, athletic 12-year-old boy, a little short for his age; fair skin with a sun-reddened tinge; thick wavy light-brown hair swept up and back from the middle of the forehead (the same lock as in R1), falling to just above the collar; the head carried with a slight tilt to his left; a bold, confident, curious expression. Clothes, the same in every view: a short off-white wool chiton belted at the waist, a short dark-red cloak pinned at the right shoulder with a small bronze pin, leather sandals. No weapons, no jewellery.

CAMERA AND COMPOSITION: Head-and-shoulders views: 85 mm look, eye level. Full-body views: 50 mm look, camera at the boy's chest height.

LIGHTING: Soft warm key light from the LEFT, gentle fill from the right, the same in every view.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no armour, no crown, no helmet, no adult features (no stubble, no beard); no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Clearly a 12-year-old boy, not a teenager of 16 or an adult.
- Same hair lock and eyes as R1, so he reads as young Alexander.
- Four separate views, same boy in all of them.

*Use:* Reference only. Attach to 08 and 11.

### R8 · Bucephalus, Alexander's horse: reference sheet

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one character reference sheet, 16:9 landscape, the largest size available: four views: (1) full body standing, side view facing left; (2) full body standing, three-quarter front view, head held high; (3) full body rearing on the hind legs, side view facing right; (4) close-up of the head, three-quarter view facing left, side by side in one row, each view separate (not overlapping), all on one plain, flat light-grey studio backdrop (about #C0C0C0) with no gradient, no floor line, no text and no labels. The same person, the same face and the same proportions in every view.

SUBJECT: Bucephalus, Alexander's war horse: a large, powerful stallion (about 15 hands, big for its time), deep chest, strong arched neck, broad forehead, muscular hindquarters. Coat: glossy jet black all over. One single white star-shaped patch in the middle of the forehead, nowhere else white (no white legs, no white socks, no blaze down the nose). Black mane and tail, the mane long and wild. Large dark, fiery eyes, flared nostrils. Tack: only a plain brown leather bridle with a simple bronze bit and leather reins; no saddle, no saddle cloth, no ornaments, no horseshoes.

CAMERA AND COMPOSITION: Side and three-quarter views: 50 mm look, camera at the horse's shoulder height, each horse the same size on the sheet. Head close-up: 85 mm look.

LIGHTING: Soft warm key light from the LEFT, gentle fill from the right, the same in every view.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS.

ANATOMY: Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no rider, no saddle, no stirrups, no horseshoes, no white legs, no braided mane, no decorations; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Exactly four legs in every full-body view; correct joints when rearing.
- Black all over except ONE white star on the forehead.
- No saddle, no stirrups, no horseshoes.

*Use:* Reference only. Attach to 10, 11, 17 and 58.

### R9 · Cleitus 'the Black': reference sheet

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one character reference sheet, 16:9 landscape, the largest size available: four views: (1) head and shoulders, front view, no helmet; (2) head and shoulders, three-quarter view facing left, no helmet; (3) full body standing in battle gear, helmet on; (4) full body, side view facing left, a sword raised high over his head at the top of a downward swing, side by side in one row, each view separate (not overlapping), all on one plain, flat light-grey studio backdrop (about #C0C0C0) with no gradient, no floor line, no text and no labels. The same person, the same face and the same proportions in every view.

SUBJECT: Cleitus 'the Black', a Macedonian cavalry commander about 45 years old; an original face, not resembling any actor, celebrity, statue or famous painting. Tall, heavy-shouldered and strong; deeply tanned dark-olive skin; thick black hair cut short; a short, full black beard with a few grey hairs; heavy black brows, a once-broken nose, a blunt, loyal, hot-tempered look. Battle gear (views 3 and 4): a bronze Boeotian helmet (rounded crown, wide flaring folded brim), a white linen cuirass with bronze shoulder-pieces, a short dark-red cloak pinned at the right shoulder, a kopis sword (single-edged, its heavy blade curving forward like a chopper), bronze greaves, leather sandal-boots. In views 1 and 2 he wears the cuirass and cloak but no helmet.

CAMERA AND COMPOSITION: Head-and-shoulders views: 85 mm look, eye level. Full-body views: 50 mm look, camera at chest height.

LIGHTING: Warm afternoon key light from the LEFT, gentle fill from the right, the same in every view.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian Companion cavalry, 4th century BC: bronze Boeotian helmets (a rounded crown with a wide, flaring, folded brim), white linen cuirasses with bronze shoulder-pieces, short cloaks in purple, dark red or saffron pinned at the right shoulder, a cornel-wood lance (xyston) about 3.5 metres long with an iron point at each end, and the kopis (a single-edged, forward-curving chopping sword). Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no Roman armour, no crest across the helmet, no shield, no horse in these views; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- The kopis curves FORWARD (like a kukri), single-edged; not a straight medieval sword, not a scimitar curving back.
- Boeotian helmet with a wide brim, not a Roman or Corinthian helmet.
- Same face in all four views; black beard.

*Use:* Reference only. Attach to 23 and 25.

### R10 · Ambhi, king of Taxila: reference sheet

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one character reference sheet, 16:9 landscape, the largest size available: four views: (1) head and shoulders, front view; (2) head and shoulders, three-quarter view facing right; (3) full body standing, three-quarter view; (4) full body on horseback, side view facing right, side by side in one row, each view separate (not overlapping), all on one plain, flat light-grey studio backdrop (about #C0C0C0) with no gradient, no floor line, no text and no labels. The same person, the same face and the same proportions in every view.

SUBJECT: Ambhi (the Greeks called him Taxiles), king of Taxila in 326 BC, about 35 years old; an original face, not resembling any actor, celebrity, statue or famous painting. Slim and of medium height, clearly smaller and lighter than King Porus; light-brown skin; a narrow face with high cheekbones; a neatly trimmed short black beard and moustache; watchful, calculating dark eyes and a thin, polite smile. A white cotton turban wound neatly and fairly low, with one thin plain gold band; small gold earrings; a fine white cotton knee-length tunic with a narrow woven border in saffron and indigo; a white cotton upper cloth over the left shoulder; gold armlets on both upper arms; a straight sword in a red leather scabbard on a cloth sash; leather sandals. View 4: he rides a bay horse with a red cotton saddle cloth and a plain leather bridle; no saddle frame, no stirrups.

CAMERA AND COMPOSITION: Head-and-shoulders views: 85 mm look, eye level. Full-body views: 50 mm look, camera at chest height.

LIGHTING: Soft warm key light from the LEFT, gentle fill from the right, the same in every view.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no crown, no jewelled turban ornament or plume, no Mughal or Rajput dress, no curved sword, no marks on the forehead; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- He must look clearly different from Porus (R2): slimmer, shorter, short beard, smaller turban.
- Straight sword; no curved talwar.
- View 4: no stirrups, horse has four legs.

*Use:* Reference only. Attach to 39, 53.

### R11 · Coenus, veteran general: reference sheet

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one character reference sheet, 16:9 landscape, the largest size available: four views: (1) head and shoulders, front view; (2) head and shoulders, three-quarter view facing right; (3) full body standing with his helmet under his left arm; (4) full body speaking, three-quarter view facing right, his right hand open and raised a little, side by side in one row, each view separate (not overlapping), all on one plain, flat light-grey studio backdrop (about #C0C0C0) with no gradient, no floor line, no text and no labels. The same person, the same face and the same proportions in every view.

SUBJECT: Coenus, a veteran Macedonian general about 55 years old; an original face, not resembling any actor, celebrity, statue or famous painting. Lean and sinewy, slightly stooped by years of marching; weather-beaten tanned skin with deep lines; short grey hair; short grey stubble; a thin white scar across the chin; tired, honest, steady grey-brown eyes. Gear, the same in every view: a dented, scratched bronze muscle cuirass over a faded red wool tunic, a worn dark-red cloak with a frayed hem pinned at the right shoulder, bronze greaves, worn leather boots, a sword on a shoulder strap; in views 3 and 4 a bronze Phrygian-style helmet (crown curving forward at the top, cheek-pieces) held under his left arm.

CAMERA AND COMPOSITION: Head-and-shoulders views: 85 mm look, eye level. Full-body views: 50 mm look, camera at chest height.

LIGHTING: Soft cool-grey key light from the LEFT, gentle fill from the right, the same in every view.

COLOUR GRADE: Grey overcast palette, about 70% saturation: muted browns, dull greens and stone greys under flat, soft, shadowless light. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no Roman armour, no crest, no shield, no cape fastened with a modern clasp; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Clearly old (about 55): grey hair, lined face.
- Dented bronze cuirass, faded red tunic; no Roman look.
- Same face in all four views.

*Use:* Reference only. Attach to 49 and 60.

---

## Redos of intro images

### E02 · scenes 1–10, 48, 54 · the war elephant, three-quarter front, trunk raised (REDO: the first one has four tusks)

```
ATTACH: E01. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: The same ancient Indian war elephant as in E01, with the same red-and-white caparison with bronze bells, the same rope girth, the same mahout in a white turban on its neck holding an iron goad, and the same archer sitting on the cloth behind him with a tall bamboo bow. Now in three-quarter front view facing the camera and slightly LEFT, trunk raised high and curled at the tip, mouth open mid-trumpet, ears spread wide, one front foot lifted.

CAMERA AND COMPOSITION: 50 mm look, camera at the elephant's knee height, looking slightly up.

LIGHTING: Soft warm light from the LEFT, matching E01.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on the elephant; the tusks may carry plain iron caps. Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes.

ANATOMY: Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft. Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no second pair of tusks, no howdah, no tower, no extra riders; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- COUNT THE TUSKS: exactly two, one each side of the trunk. The first E02 had four.
- One trunk, two ears, four legs.
- Two riders only (mahout and archer).

*Use:* Replaces E02 in the intro and the elephant tokens.

### G03 · scenes 10 (question 1 medallion) · crossed swords (REDO: the Indian sword's hilt looked medieval European)

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Each object sits fully inside the frame with empty grey around it; when there are several objects they stand well apart, not touching or overlapping. Crisp, clean edges. A soft contact shadow directly under each object is fine; no other shadows.

SUBJECT: TWO ancient swords crossed in an X, seen from straight above. On the LEFT: a Greek xiphos of the 4th century BC: a leaf-shaped double-edged bronze-coloured iron blade about 60 cm long that widens toward the tip, a short bar cross-guard, a grip wrapped in leather, a small round pommel. On the RIGHT: an ancient Indian broad sword as Arrian describes, about one metre long: a straight, broad, double-edged iron blade with a rounded point, a simple grip wrapped in cord for two hands, a small plain bronze guard that is just a narrow collar (NOT a long cross-guard), and a plain round flat pommel.

CAMERA AND COMPOSITION: Top-down, 50 mm look, the X centred.

LIGHTING: Soft even light from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no long medieval cross-guard, no knightly pommel, no curved blades, no engraving, no gems; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- The Indian sword has NO long cross-guard (that is medieval Europe).
- Both blades straight; no writing on the blades.

*Use:* Replaces G03 (question 1 medallion).

---

## 2. Map primer (scenes 13–16)

### 01 · scene 15 · a Persian satrap (provincial governor): portrait card

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: A Persian satrap of the Achaemenid empire, about 50 years old; an original face, not resembling any actor, celebrity, statue or famous painting. Olive skin; a full, carefully curled black-and-grey beard in rows of ringlets; dark eyes lined with kohl; a soft white felt tiara whose side flaps are tied under the chin; a saffron-yellow long-sleeved robe with a purple border at the neck; a heavy gold torque with lion-head ends; gold earrings; a proud, watchful, wealthy look.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing RIGHT, the eyes sharp.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Achaemenid court dress, 4th century BC: long robes with wide sleeves, trousers, soft felt tiaras or hoods tied under the chin, gold torques with animal-head ends, gold bracelets and earrings, curled beards. No turbans, no Arab, Ottoman or Mughal dress, no Islamic ornament. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no crown (only the Great King wears one), no turban, no Islamic or Mughal ornament; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Felt tiara with flaps under the chin, not a turban.
- Curled beard; gold torque with animal-head ends.

*Use:* Rises at a satrapy capital on 'Satrap'.

### 02 · scene 16 · Athens burns, 480 BC: plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The Acropolis of Athens being burned by the Persian army in September 480 BC, seen at dusk from a hillside across the valley to the south-west, about 600 m away. On top of the steep limestone rock stand the OLD temples of that time: smaller limestone temples with wooden roofs and an older, half-built marble temple still surrounded by wooden scaffolding (NOT the finished Parthenon we know today, which was built 30 years later). Their wooden roofs and the scaffolding burn with tall orange flames; thick black-brown smoke rises and drifts to the RIGHT across the sky. The old rough stone walls around the rock glow orange. On the lower slopes: olive trees and small flat-roofed houses, some smoking. On the winding path up the rock, a few tiny dark figures of Persian soldiers with torches and wicker shields (very small, no faces).

CAMERA AND COMPOSITION: 35 mm look, camera at eye level on the opposite hillside; the Acropolis fills the RIGHT two-thirds; the upper-left third is smoky sky with nothing important in it (titles go there).

LIGHTING: The fire is the key light, from the top of the rock; a fading blue dusk sky behind from the LEFT.

COLOUR GRADE: Dusk-with-smoke palette, about 65% saturation: a dull orange sky seen through grey-brown smoke, ash-grey ruins, faint ember glow. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Achaemenid Persian army, 4th century BC: soldiers in soft felt hoods (tiaras) whose side flaps wrap under the chin, long-sleeved knee-length tunics over trousers in purple, saffron, brown and off-white, scale-armour shirts on some, short composite bows in a combined bow-case and quiver, short spears, large rectangular wicker shields (spara), and the akinakes (a short straight sword in a scabbard hung on the right hip). No turbans, no Arab or Ottoman dress, no curved scimitars, no chain mail, no metal plate armour. Macedonian and Greek architecture of the 4th century BC: Doric stone columns coated in white stucco, red terracotta roof tiles, walls of stone and mud-brick plastered white or ochre, pebble-mosaic floors, painted wooden doors. No Roman arches, no domes, no concrete, no glass windows. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no intact Parthenon, no modern Athens, no Roman buildings, no ships, no gore; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- NOT the famous finished Parthenon: the temple is half-built with scaffolding.
- No modern city around the hill.

*Use:* 2.5D plate behind our fire and smoke sprites while the scrubber reads 480 ई.पू.

### 03 · scene 16 · Persian soldiers with torches (foreground layer): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Five Achaemenid Persian infantrymen seen from BEHIND and slightly to their left, walking away from the camera up a slope in a loose group, each holding a burning torch high in the right hand and a rectangular wicker shield on the left arm; soft felt hoods, long-sleeved knee-length tunics in brown and saffron over trousers, quivers on their backs. No face is visible.

CAMERA AND COMPOSITION: 35 mm look, camera at waist height a few metres behind them, looking slightly up the slope.

LIGHTING: Warm orange firelight from above and ahead of them (the burning hill), a cool blue dusk fill from the LEFT; their backs mostly in shadow with orange rim light on the edges.

COLOUR GRADE: Dusk-with-smoke palette, about 65% saturation: a dull orange sky seen through grey-brown smoke, ash-grey ruins, faint ember glow. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Achaemenid Persian army, 4th century BC: soldiers in soft felt hoods (tiaras) whose side flaps wrap under the chin, long-sleeved knee-length tunics over trousers in purple, saffron, brown and off-white, scale-armour shirts on some, short composite bows in a combined bow-case and quiver, short spears, large rectangular wicker shields (spara), and the akinakes (a short straight sword in a scabbard hung on the right hip). No turbans, no Arab or Ottoman dress, no curved scimitars, no chain mail, no metal plate armour. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no faces, no turbans, no scimitars; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Torches held in hands, flames upright.
- Felt hoods, not turbans; five men, all from behind.

*Use:* Foreground layer over 02; parallax walk-in.

---

## 3. Pella का लड़का (scenes 17–20)

### 04 · scene 17 · Philip II at 27 (portrait card): portrait card

```
ATTACH: R6. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: The same man as in R6, at age 27 (view 1 of the sheet): both eyes healthy, no scar. Head and chest, a deep purple wool cloak pinned at the right shoulder with a round gold brooch over a white chiton; short dark-brown beard; a proud, confident young king's look with the hint of a smile.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing RIGHT.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no crown, no scar, no eye patch; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Both eyes normal (the arrow wound comes later).
- Same face as R6.

*Use:* Rises out of Pella on 'राजा Philip'.

### 05 · scene 17 · Pella, capital of Macedon, 356 BC (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: An aerial view of Pella, the capital of Macedon, on a summer morning in 356 BC, looking north. A walled Greek city on gentle rising ground beside a wide, shallow lake (Lake Loudias) that is joined to the sea by a river; a rectangular grid of streets with white-plastered houses, red terracotta tile roofs and inner courtyards; a large open market square (agora) surrounded by long colonnaded halls (stoas); on the higher ground to the north, the royal palace: a large complex of courtyards ringed by white Doric colonnades. Around the city: green plains, wheat fields, rows of poplars, the river with small boats; low blue mountains on the horizon. Thin morning haze; wisps of smoke from cooking fires.

CAMERA AND COMPOSITION: Aerial, about 300 m up, 28 mm look, looking down at 30°; the palace sits on the upper-right third; the lake on the left.

LIGHTING: Early-morning sun from the LEFT (east), long soft shadows falling to the right.

COLOUR GRADE: Pale dawn palette, about 75% saturation: soft peach and rose in the sky, cool blue-grey shadows, thin mist near the ground. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian and Greek architecture of the 4th century BC: Doric stone columns coated in white stucco, red terracotta roof tiles, walls of stone and mud-brick plastered white or ochre, pebble-mosaic floors, painted wooden doors. No Roman arches, no domes, no concrete, no glass windows. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no Roman arches, no domes, no amphitheatre, no modern roads; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Red-tile roofs and courtyards; no domes.
- Lake on the left, palace on the high ground.

*Use:* POP-up from the Pella pin; slow aerial push in code.

### 06 · scene 18 · Aristotle (portrait card): portrait card

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: Aristotle, the Greek philosopher, aged about 41 (343 BC). His features follow the well-known ancient bust of Aristotle but painted as a living man: a slim, small-framed man; a short, neatly trimmed dark-brown beard with grey in it; short hair receding from a high forehead; small, sharp, attentive eyes; a calm, thoughtful mouth. An off-white wool himation draped over the left shoulder and around the body.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing LEFT.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no laurel wreath, no scroll in shot, no marble-statue look (he is a living man); no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Looks like a real living man (skin colour, real hair), not a white marble bust.
- Short beard, receding hair.

*Use:* Name card on 'Aristotle'.

### 07 · scene 18 · Mieza, the school in the grove (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The Nymphaeum of Mieza in Macedonia, where Aristotle taught the young Alexander, around 343 BC: a quiet green grove at the foot of a pale limestone cliff with natural cave openings; a clear stream with small stepped pools; old plane trees; at the centre-left a simple open portico of a few white Doric columns built against the cliff, with stone benches in its shade. The open ground in the front centre is EMPTY (two figures are added later as a separate layer). No people in this image.

CAMERA AND COMPOSITION: 35 mm look, camera at standing eye level inside the grove; the portico at centre-left, the stream on the right.

LIGHTING: Late-morning sun from the LEFT filtering softly through leaves; no hard dappled spots on the empty front area.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian and Greek architecture of the 4th century BC: Doric stone columns coated in white stucco, red terracotta roof tiles, walls of stone and mud-brick plastered white or ochre, pebble-mosaic floors, painted wooden doors. No Roman arches, no domes, no concrete, no glass windows. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no people, no statues, no Roman arches; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- No people.
- Front-centre ground left empty.

*Use:* Plate under 08 for the 2.5D 'teacher and pupil' shot.

### 08 · scene 18 · Aristotle teaching the boy Alexander (hero layer): cut-out layer

```
ATTACH: R7, 06. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Aristotle (the same man as image 06) sits on a plain stone bench on the LEFT, turned toward the right, one hand raised mid-explanation, a rolled papyrus scroll in his other hand. The boy Alexander (the same boy as R7, age 13) sits on a lower stone block on the RIGHT facing him, leaning forward, listening hard, his chin resting on his fist. Both full body, seen from the side at a slight three-quarter angle. The bench and the block are part of this cut-out.

CAMERA AND COMPOSITION: 50 mm look, camera at seated eye level, side view.

LIGHTING: Soft warm key light from the LEFT; no dappled shadows.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no writing on the scroll, no other people, no table, no books; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Aristotle matches 06; the boy matches R7 (about 13, no beard).
- Scroll closed or blank, no letters.
- Five fingers on every hand.

*Use:* Hero layer on 07.

### 09 · scene 19 · the horse field outside Pella (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: An open horse field outside Pella, about 344 BC, late afternoon: flat trampled grass and dust; a low wooden rail fence running across the middle distance; behind the fence, a loose group of about ten grooms and noblemen in chitons and cloaks watching (small, about one tenth of the frame height, faces not readable); on the right a stone stable with a red-tile roof; low hills beyond. The open ground in the front centre is EMPTY (the horse and the boy are added as layers).

CAMERA AND COMPOSITION: 35 mm look, camera at eye level, standing in the field.

LIGHTING: Low golden sun on the LEFT side of the sky; long shadows fall to the RIGHT across the field.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian and Greek architecture of the 4th century BC: Doric stone columns coated in white stucco, red terracotta roof tiles, walls of stone and mud-brick plastered white or ochre, pebble-mosaic floors, painted wooden doors. No Roman arches, no domes, no concrete, no glass windows. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no horse in the foreground, no modern fence; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Sun clearly on the LEFT and shadows to the right (the story depends on it).
- Front-centre empty.

*Use:* Plate for the Bucephalus POP; I draw the horse's shadow in code.

### 10 · scene 19 · Bucephalus rearing in fear (cut-out): cut-out layer

```
ATTACH: R8. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: The same horse as R8 (Bucephalus): rearing high on its hind legs, front hooves kicking in the air, head thrown back, mane flying, eyes wide and white-rimmed with fear, nostrils flared, the loose reins flying free. Body facing RIGHT (away from the sun). Only the horse, no person.

CAMERA AND COMPOSITION: 35 mm look, camera low at the horse's knee height, side view.

LIGHTING: Low golden sun from the LEFT, the horse's left side lit, warm rim on the mane.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS.

ANATOMY: Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no rider, no saddle, no stirrups, no horseshoes, no white legs; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Four legs, natural rearing pose (hind legs bent, front legs in the air).
- Black with one white star only.

*Use:* POP-up layer: the horse stands up out of the board.

### 11 · scene 19 · the boy turns Bucephalus to the sun (hero layer): cut-out layer

```
ATTACH: R7, R8. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: The boy Alexander (the same boy as R7, age 12) stands at the horse's left side holding the reins short near the bit in his right hand, his left hand stroking the horse's neck, gently turning the horse's head toward the LEFT (toward the sun). Bucephalus (the same horse as R8) now stands with all four hooves on the ground, calmer, ears turning toward the boy, head slightly lowered. Both full body, side view, the horse facing LEFT.

CAMERA AND COMPOSITION: 50 mm look, camera at the boy's chest height, side view.

LIGHTING: Low golden sun from the LEFT, lighting the faces of the boy and the horse.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no saddle, no stirrups, no adult rider, no other people; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- The horse faces LEFT, toward the sun.
- Boy about 12, R7 face; horse R8.

*Use:* Replaces 10 on the turn; the horse's shadow swings behind it in code.

### 12 · scene 19 · Philip moved to tears (portrait card): portrait card

```
ATTACH: R6. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: The same man as R6 at age 40: his RIGHT eye blind, with the vertical scar, exactly as in the reference. His good left eye is wet with tears, one tear running down the cheek; a proud, moved half-smile. Purple cloak with the gold brooch over a white chiton.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing RIGHT.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no crown, no eye patch; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- The blind, scarred eye is the RIGHT eye.
- Same face as R6.

*Use:* Card with Philip's speech bubble.

---

## 4. Philip की मशीन (scenes 21–24)

### 13 · scene 22 · one phalanx soldier and his 6-metre sarissa (scale cut-out, PORTRAIT 9:16): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, PORTRAIT 9:16 (taller than wide), the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: One Macedonian phalanx soldier standing upright, full body, side view facing RIGHT, holding his sarissa vertically beside him with both hands at chest height, its iron butt-spike planted on the ground. The WHOLE pike is in the frame: it is about 6 metres long, about three and a half times his height, and its small leaf-shaped iron head is near the top of the image. He wears a bronze Phrygian-style helmet, a white linen cuirass, a short faded-red tunic, bronze greaves; the small round bronze shield hangs on his left shoulder from a neck strap.

CAMERA AND COMPOSITION: 50 mm look from about 15 m away so the whole pike fits; camera at the man's chest height.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no second soldier, no flag on the pike, no big shield; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- The pike is 3.5× his height and fully in frame (head and butt-spike both visible).
- Small shield on the shoulder, not a big round hoplite shield on the arm.

*Use:* Scale chip beside the house (14) on '6 मीटर'.

### 14 · scene 22 · a modern two-storey Indian house (scale cut-out): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: A typical small, modern two-storey house of a North Indian town today, seen straight from the front: about 7 metres tall, a flat concrete roof with a low parapet, plastered walls painted pale cream, a wooden front door and one window with a plain iron grille on the ground floor, two windows with plain iron grilles and a small balcony on the first floor; a strip of pavement under it. Plain and clean.

CAMERA AND COMPOSITION: 50 mm look, straight-on, camera at first-floor height from across the street (no perspective tilt).

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

DO NOT INCLUDE: no water tank, no signboards, no wires, no dish antenna, no people, no vehicles, no religious symbols, no brand names, no house number; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Exactly two storeys.
- No text, signs, tanks or symbols.

*Use:* Scale chip: the sarissa (13) stands against it.

### 15 · scene 23 · anvil and hammer (metaphor props): prop

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Each object sits fully inside the frame with empty grey around it; when there are several objects they stand well apart, not touching or overlapping. Crisp, clean edges. A soft contact shadow directly under each object is fine; no other shadows.

SUBJECT: TWO separate objects. (1) An ancient blacksmith's anvil: a heavy, dark, pitted iron block with a flat top, set on a squared wooden stump, faint hammer marks on its face, three-quarter side view. (2) A blacksmith's hammer: a heavy iron head on a worn wooden handle, lying on its side.

CAMERA AND COMPOSITION: 50 mm look, slightly above, three-quarter view.

LIGHTING: Soft warm light from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no modern anvil horn with a hardy hole, no steel shine, no glowing metal; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Two separate objects, not touching.

*Use:* The anvil goes under the phalanx, the hammer over the cavalry.

### 16 · scene 23 · a Companion cavalryman charging (cut-out): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: One Macedonian Companion cavalryman at full gallop, side view moving to the RIGHT, leaning forward, the xyston lance held overhand and levelled forward, his dark-red cloak flying behind. Bronze Boeotian helmet, white linen cuirass with bronze shoulder-pieces, bare legs. The horse a bay, mid-stride in a natural gallop with one front leg reaching forward.

CAMERA AND COMPOSITION: 50 mm look, camera at the horse's shoulder height, side view.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian Companion cavalry, 4th century BC: bronze Boeotian helmets (a rounded crown with a wide, flaring, folded brim), white linen cuirasses with bronze shoulder-pieces, short cloaks in purple, dark red or saffron pinned at the right shoulder, a cornel-wood lance (xyston) about 3.5 metres long with an iron point at each end, and the kopis (a single-edged, forward-curving chopping sword). Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no stirrups, no saddle frame, no shield on his arm; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- NO stirrups (his feet hang free).
- Four horse legs in a real gallop pose.

*Use:* The 'hammer' token, swung round the flank.

---

## 5. 20 साल का राजा (scenes 25–27)

### 17 · scene 25 · Alexander at 18 leads the charge at Chaeronea (cut-out): cut-out layer

```
ATTACH: R1, R8. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Alexander (the same man as R1, younger: 18 years old, smooth-faced) riding Bucephalus (the same horse as R8) at a full canter toward the RIGHT, three-quarter side view; he twists to look back over his left shoulder, mouth open, calling his men forward, his xyston lance raised in his right hand. Bronze Boeotian helmet with a short white horsehair plume, white linen cuirass with bronze scale panels at the sides, a purple cloak flying.

CAMERA AND COMPOSITION: 50 mm look, camera at the rider's knee height, looking slightly up.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian Companion cavalry, 4th century BC: bronze Boeotian helmets (a rounded crown with a wide, flaring, folded brim), white linen cuirasses with bronze shoulder-pieces, short cloaks in purple, dark red or saffron pinned at the right shoulder, a cornel-wood lance (xyston) about 3.5 metres long with an iron point at each end, and the kopis (a single-edged, forward-curving chopping sword). Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no stirrups, no saddle frame, no beard; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- He looks 18 (no beard, young face) and like R1.
- Black horse with one white star.
- No stirrups.

*Use:* Rises at Chaeronea with the age card '18'.

### 18 · scene 26 · the theatre of Aegae at dawn, 336 BC (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The theatre of Aegae (today's Vergina) in Macedonia at dawn in summer 336 BC, seen from inside the side entrance passage at ground level: a wide semicircle of seats on a hillside, packed with thousands of spectators in light festive clothes and wreaths (small, distant, no readable faces); a round beaten-earth floor in the middle; across that floor a procession carries twelve painted statues of the Olympian gods on wooden platforms; plain coloured cloth banners; on the hill above, a palace with a white colonnade. Thin morning mist; the low sun just rising behind the hill. The centre of the passage in front of the camera is EMPTY (Philip is a separate layer).

CAMERA AND COMPOSITION: 24 mm look, eye level, from inside the shadowed stone passage looking out into the bright theatre; the left third of the frame is the dark stone wall of the passage.

LIGHTING: Low dawn sun from the RIGHT, behind the hill, backlighting the crowd and the mist.

COLOUR GRADE: Pale dawn palette, about 75% saturation: soft peach and rose in the sky, cool blue-grey shadows, thin mist near the ground. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian and Greek architecture of the 4th century BC: Doric stone columns coated in white stucco, red terracotta roof tiles, walls of stone and mud-brick plastered white or ochre, pebble-mosaic floors, painted wooden doors. No Roman arches, no domes, no concrete, no glass windows. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no Roman amphitheatre, no stone arches, no gore; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Greek theatre (semicircle on a hillside), not a Roman oval arena.
- Passage centre empty.

*Use:* Plate under 19 and 20.

### 19 · scene 26 · Philip walks into the theatre (hero layer): cut-out layer

```
ATTACH: R6. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Philip II (the same man as R6, age 46: the blind, scarred RIGHT eye; grey in the beard) seen from behind and from his left side, full body, walking forward alone with his arms opening wide toward a crowd ahead of him; a white wool cloak over a white chiton; no armour and no weapon (he told his guards to stay back).

CAMERA AND COMPOSITION: 35 mm look, camera at waist height a few metres behind him.

LIGHTING: Low dawn sun ahead of him and to the RIGHT: a bright rim of light on his right edge and shoulders; his back in soft shadow.

COLOUR GRADE: Pale dawn palette, about 75% saturation: soft peach and rose in the sky, cool blue-grey shadows, thin mist near the ground. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no crown, no guards, no blood; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- White clothes, no armour, no weapon.
- Rim light on the right side.

*Use:* Hero layer on 18.

### 20 · scene 26 · the bodyguard's hand and dagger (foreground layer): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: A man's right hand and forearm only, close up, from the side: gripping a short dagger (a straight, double-edged iron blade about 25 cm long, a bronze hilt with a simple rounded pommel), held low and half hidden in the fold of a dark-red wool cloak; the blade catches one sharp glint of light. Only the hand, the forearm and a piece of the cloak: no face, no body.

CAMERA AND COMPOSITION: 85 mm look, close-up, camera at the hand's height.

LIGHTING: Dawn light from the RIGHT, a single bright glint on the blade edge.

COLOUR GRADE: Pale dawn palette, about 75% saturation: soft peach and rose in the sky, cool blue-grey shadows, thin mist near the ground. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no blood, no face, no second hand; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Five fingers wrapped round the hilt.
- No blood.

*Use:* Foreground layer: slides in on 'चाकू'.

---

## 6. Asia में कदम (scenes 28–30)

### 21 · scene 29 · the Granicus river battle (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The battle at the Granicus river, May 334 BC, in north-west Asia Minor: a steep, muddy bank on the far side of a shallow, fast brown river; a swirling mass of cavalry fighting in the water and on the bank, spray and dust in the air: Persian horsemen in felt hoods and saffron and purple tunics with javelins, Macedonian riders in bronze Boeotian helmets and white linen cuirasses with lances; broken lance shafts floating in the water. The figures are mid-distance and many; NO single hero in the middle (the main figures are separate layers). The centre of the frame is a little clearer, veiled by dust.

CAMERA AND COMPOSITION: 35 mm look, camera low in the shallow water at the river's edge, looking across to the far bank.

LIGHTING: Afternoon sun from the LEFT, backlit dust glowing gold, sparkling spray.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian Companion cavalry, 4th century BC: bronze Boeotian helmets (a rounded crown with a wide, flaring, folded brim), white linen cuirasses with bronze shoulder-pieces, short cloaks in purple, dark red or saffron pinned at the right shoulder, a cornel-wood lance (xyston) about 3.5 metres long with an iron point at each end, and the kopis (a single-edged, forward-curving chopping sword). Achaemenid Persian army, 4th century BC: soldiers in soft felt hoods (tiaras) whose side flaps wrap under the chin, long-sleeved knee-length tunics over trousers in purple, saffron, brown and off-white, scale-armour shirts on some, short composite bows in a combined bow-case and quiver, short spears, large rectangular wicker shields (spara), and the akinakes (a short straight sword in a scabbard hung on the right hip). No turbans, no Arab or Ottoman dress, no curved scimitars, no chain mail, no metal plate armour. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no blood, no severed limbs, no bodies in close-up, no flags with writing; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- No stirrups on anyone.
- Persians in felt hoods, Macedonians in brimmed helmets.

*Use:* Plate for the STROBE pages and 22/23.

### 22 · scene 29 · a Persian noble with his sword raised (cut-out): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: A Persian nobleman on horseback, three-quarter side view facing RIGHT, rising up on his horse with a straight sword raised high above his head in his right hand, about to strike down; a felt hood, a scale-armour shirt over a purple tunic, saffron trousers, a gold torque; his face fierce, mouth open. A big bay horse with a purple saddle cloth, all four legs on the ground, braced.

CAMERA AND COMPOSITION: 35 mm look, camera low at the horse's knee height, looking up.

LIGHTING: Afternoon sun from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Achaemenid Persian army, 4th century BC: soldiers in soft felt hoods (tiaras) whose side flaps wrap under the chin, long-sleeved knee-length tunics over trousers in purple, saffron, brown and off-white, scale-armour shirts on some, short composite bows in a combined bow-case and quiver, short spears, large rectangular wicker shields (spara), and the akinakes (a short straight sword in a scabbard hung on the right hip). No turbans, no Arab or Ottoman dress, no curved scimitars, no chain mail, no metal plate armour. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no curved scimitar, no stirrups, no turban; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Straight sword raised over his head; five fingers.
- No stirrups.

*Use:* STROBE page 1: the raised sword.

### 23 · scene 29 · Cleitus's swing (hero cut-out): cut-out layer

```
ATTACH: R9. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Cleitus (the same man as R9, helmet on) on horseback, side view facing LEFT, at the top of a powerful downward swing of his kopis over his head, body twisted, face fierce; his horse lunging forward with its front legs reaching. Full body including the whole horse.

CAMERA AND COMPOSITION: 35 mm look, camera at the horse's shoulder height.

LIGHTING: Afternoon sun from the LEFT, lighting his face.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian Companion cavalry, 4th century BC: bronze Boeotian helmets (a rounded crown with a wide, flaring, folded brim), white linen cuirasses with bronze shoulder-pieces, short cloaks in purple, dark red or saffron pinned at the right shoulder, a cornel-wood lance (xyston) about 3.5 metres long with an iron point at each end, and the kopis (a single-edged, forward-curving chopping sword). Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no blood, no severed arm, no stirrups; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Kopis curves forward; one sword, held in one hand.
- No blood or severed limb.
- Face matches R9.

*Use:* 2.5D hero on 21 with dust layers.

### 24 · scene 29 · Alexander's helmet, one plume sheared off (prop): prop

```
ATTACH: R1. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Each object sits fully inside the frame with empty grey around it; when there are several objects they stand well apart, not touching or overlapping. Crisp, clean edges. A soft contact shadow directly under each object is fine; no other shadows.

SUBJECT: The bronze helmet from R1: a Phrygian-style helmet (crown curving forward at the top, hinged cheek-pieces) with two tall white feather plumes standing on its sides. The LEFT plume has been sliced clean off halfway, its cut feathers ragged; a fresh, bright gash runs across the bronze crown where a sword struck it. Three-quarter side view, sitting upright.

CAMERA AND COMPOSITION: 85 mm look, eye level, three-quarter view.

LIGHTING: Afternoon sun from the LEFT, bright glint along the gash.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no head inside, no blood; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- One plume cut, one intact; a gash across the crown.
- Same helmet as in R1.

*Use:* STROBE page 2: the helmet.

### 25 · scene 29, 42 · Cleitus (portrait card): portrait card

```
ATTACH: R9. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: The same man as R9, no helmet, a white linen cuirass with bronze shoulder-pieces and a dark-red cloak; a steady, loyal, slightly fierce look.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing RIGHT.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no helmet, no weapon in shot; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Same face as R9; black beard.

*Use:* Name card; gets the red pulse and later the red X.

---

## 7. दो बार भागा शहंशाह (scenes 31–39)

### 26 · scene 31 · the plain of Issus (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The plain of Issus in November 333 BC: a narrow coastal plain squeezed between steep forested mountains on the LEFT and the calm grey-blue Mediterranean on the RIGHT, crossed in the foreground by the shallow, stony Pinarus river. On the far bank a huge Persian army stretches from the hills to the sea in dense rows: infantry blocks with tall wicker shields, cavalry by the shore, many plain coloured cloth banners on poles; dust rising. The centre-far distance is hazy (the royal chariot is a separate layer).

CAMERA AND COMPOSITION: 28 mm look, camera about 10 m up on a low rise on the Macedonian side, looking across the river; horizon at the upper third.

LIGHTING: Afternoon sun from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Achaemenid Persian army, 4th century BC: soldiers in soft felt hoods (tiaras) whose side flaps wrap under the chin, long-sleeved knee-length tunics over trousers in purple, saffron, brown and off-white, scale-armour shirts on some, short composite bows in a combined bow-case and quiver, short spears, large rectangular wicker shields (spara), and the akinakes (a short straight sword in a scabbard hung on the right hip). No turbans, no Arab or Ottoman dress, no curved scimitars, no chain mail, no metal plate armour. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no chariot in the centre, no flags with writing, no castles; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Mountains left, sea right.
- No text on banners.

*Use:* DIVE through dust into this plate; 27 and 28 on top.

### 27 · scene 31, 37 · Darius turns his chariot and flees (hero cut-out): cut-out layer

```
ATTACH: R3. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Darius III (the same man as R3: tall gold crown, long curled beard, purple robe with a white central stripe) standing in his royal war chariot: a tall two-wheeled car with gilded side panels and big spoked wheels, drawn by FOUR horses; the driver beside him wrenches the reins and turns the horses hard to the RIGHT; Darius looks back over his shoulder in fear, one hand gripping the rail. The whole chariot and team in three-quarter view, turning away.

CAMERA AND COMPOSITION: 35 mm look, camera at the horses' head height.

LIGHTING: Afternoon sun from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Achaemenid court dress, 4th century BC: long robes with wide sleeves, trousers, soft felt tiaras or hoods tied under the chin, gold torques with animal-head ends, gold bracelets and earrings, curled beards. No turbans, no Arab, Ottoman or Mughal dress, no Islamic ornament. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no scythes on the wheels, no stirrups, no banner with writing; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Exactly four horses, 16 legs, correct harness.
- Darius matches R3.
- Two people in the chariot.

*Use:* 2.5D hero on 26; reused at Gaugamela (37).

### 28 · scene 31 · Companion cavalry charging, from behind (foreground layer): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Four Macedonian Companion cavalrymen seen from directly behind and slightly to the side, galloping away from the camera, lances levelled forward, dark-red and purple cloaks streaming, dust kicked up by the hooves; the horses' hindquarters and tails nearest the camera; no face visible.

CAMERA AND COMPOSITION: 35 mm look, camera low at the horses' hock height, close behind them.

LIGHTING: Afternoon sun from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian Companion cavalry, 4th century BC: bronze Boeotian helmets (a rounded crown with a wide, flaring, folded brim), white linen cuirasses with bronze shoulder-pieces, short cloaks in purple, dark red or saffron pinned at the right shoulder, a cornel-wood lance (xyston) about 3.5 metres long with an iron point at each end, and the kopis (a single-edged, forward-curving chopping sword). Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no stirrups, no faces; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Four riders, sixteen horse legs, no merged legs.
- No stirrups.

*Use:* Foreground layer for the push toward the chariot.

### 29 · scene 33 · Darius's captured royal tent (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: Inside the captured royal tent of Darius after the battle of Issus, 333 BC, at night by lamplight: a vast tent of heavy purple and saffron woven cloth hung on tall carved cedar poles; thick patterned carpets; low couches with gold feet; gold drinking cups and jugs, a gold incense burner with thin smoke, bronze oil lamps on tall stands; the entrance curtain pulled half open on the left, showing the dark night and the silhouette of one Macedonian sentry with a long pike (small, no face). The middle of the carpet is EMPTY (the royal women are a separate layer).

CAMERA AND COMPOSITION: 28 mm look, eye level, from the side of the tent.

LIGHTING: Warm oil-lamp light from several lamps, the strongest from the LEFT.

COLOUR GRADE: Oil-lamp interior palette, about 75% saturation: warm amber and honey light falling off into deep brown shadows that keep their detail. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Achaemenid court dress, 4th century BC: long robes with wide sleeves, trousers, soft felt tiaras or hoods tied under the chin, gold torques with animal-head ends, gold bracelets and earrings, curled beards. No turbans, no Arab, Ottoman or Mughal dress, no Islamic ornament. Achaemenid Persian architecture: Persepolis-style halls of tall, slender, fluted stone columns crowned with double-bull capitals, cedar roof beams, grand double stone stairways carved with reliefs of tribute bearers, mud-brick walls. No domes, no pointed arches, no minarets, no blue tiled domes (Islamic architecture is more than 1,000 years later). Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no people in the centre, no writing on cloth, no Islamic patterns; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Centre of the carpet empty.
- Patterns are geometric or animal, not Arabic script.

*Use:* Plate under 30.

### 30 · scene 33 · Darius's mother, wife and daughters (cut-out): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Four Persian royal women of 333 BC, full body, kneeling close together on a small carpet (part of the cut-out), grieving but dignified: in the middle, the elderly queen mother (about 70, grey hair under a long veil, a dark purple robe, sitting upright and proud); beside her the young queen (veiled, a deep-red robe with gold trim) holding the two princesses, girls of about 8 and 12 in saffron robes, who cling to her. Long-sleeved robes, veils over the hair, gold earrings and bracelets. Three-quarter view facing RIGHT; each face an original face, not resembling any actor, celebrity, statue or famous painting, all different.

CAMERA AND COMPOSITION: 50 mm look, eye level of the kneeling women.

LIGHTING: Warm oil-lamp light from the LEFT.

COLOUR GRADE: Oil-lamp interior palette, about 75% saturation: warm amber and honey light falling off into deep brown shadows that keep their detail. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Achaemenid court dress, 4th century BC: long robes with wide sleeves, trousers, soft felt tiaras or hoods tied under the chin, gold torques with animal-head ends, gold bracelets and earrings, curled beards. No turbans, no Arab, Ottoman or Mughal dress, no Islamic ornament. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no men, no chains, no tears of blood, nothing revealing; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Four women: one old, one young, two girls.
- Modest long robes and veils.

*Use:* Layer on 29.

### 31 · scene 34 · Tyre, the island city, and the half-built causeway (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The island city of Tyre in 332 BC, seen from the air about 200 m above the sea, looking west from the mainland. A rocky island about 1 km offshore, completely ringed by tall stone walls with square towers rising straight out of the sea, packed with tall flat-roofed stone houses, two harbours with Phoenician galleys. From the mainland shore in the foreground, a straight causeway (mole) of stones and earth about 60 m wide runs HALFWAY out toward the island, unfinished: workers, ox-carts and piles of stones on it, and at its tip two tall wooden siege towers covered with hides. All figures small, no readable faces. Calm blue-green sea with wakes around the causeway.

CAMERA AND COMPOSITION: Aerial, 24 mm look, 35° downward angle; the causeway runs from the bottom-centre toward the island in the upper half.

LIGHTING: Morning sun from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no bridge reaching the island, no modern harbour, no domes; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- The causeway stops halfway: it is not finished.
- Walls rise straight from the sea.

*Use:* POP-up from the Tyre pin before the morph.

### 32 · scene 35 · Alexandria being laid out, 331 BC (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The site of Alexandria in Egypt in early 331 BC, on the day the city is marked out: a long, low limestone strip of land between the Mediterranean on the RIGHT and a large lake (Lake Mareotis) on the LEFT; offshore, the small rocky island of Pharos, bare (NO lighthouse: it was built 50 years later). On the land, the plan of the city is marked out on the ground in pale lines (the sources say it was marked with barley meal): one very wide, straight main avenue and a grid of streets, with wooden stakes, a few first stone foundations, workers, donkeys and ox-carts, and a few tents (all tiny, no faces); flocks of birds over the lines.

CAMERA AND COMPOSITION: Aerial, 24 mm look, 30° downward angle, looking north toward the sea.

LIGHTING: Afternoon sun from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no lighthouse, no finished city, no Roman buildings, no domes, no palm-tree rows in a modern street; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- NO lighthouse on Pharos.
- The city is only lines and foundations.

*Use:* 2.5D plate while the Alexandria icon builds.

### 33 · scene 38 · the Ishtar Gate of Babylon opens (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The Ishtar Gate of Babylon in October 331 BC, seen from the paved processional way outside it: a massive double gateway faced with deep-blue glazed bricks bearing rows of yellow-and-white bulls and dragons in low relief, stepped crenellations along the top; the huge cedar doors plated with bronze stand OPEN; flower petals and green palm fronds scattered on the road (Babylon welcomed Alexander with flowers); townspeople in long fringed robes and soft caps lining both sides of the road (small, no readable faces). The empty centre of the road leads the eye through the open gate.

CAMERA AND COMPOSITION: 28 mm look, eye level, centred on the road, symmetrical.

LIGHTING: Morning sun from the LEFT, the blue glaze glinting.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Babylon in the 4th century BC: massive mud-brick walls, the Ishtar Gate faced with deep-blue glazed bricks bearing rows of yellow-and-white bulls and dragons in low relief, stepped crenellations, the stepped ziggurat Etemenanki, the Euphrates lined with date palms. No domes, no pointed arches, no minarets, no mosques. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no lions on the gate itself (they are on the road walls), no domes, no writing on the bricks; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Blue glazed brick with bulls and dragons.
- Doors open.
- No text.

*Use:* DIVE into Babylon on 'दरवाज़े खोल देता है'.

### 34 · scene 38 · a stack of Persian silver (prop): prop

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Each object sits fully inside the frame with empty grey around it; when there are several objects they stand well apart, not touching or overlapping. Crisp, clean edges. A soft contact shadow directly under each object is fine; no other shadows.

SUBJECT: One large stack of ancient silver: hundreds of rough cast silver ingots (irregular bun-shaped pieces and flat bars, dull grey-white with a darker patina) piled in a low pyramid, with two leather sacks spilling small, thick silver coins at its foot (each coin stamped only with a tiny running archer figure, no letters).

CAMERA AND COMPOSITION: 50 mm look, slightly above, three-quarter view.

LIGHTING: Soft warm light from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no gold, no modern bars with stamps or numbers, no letters on the coins; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Silver, not gold.
- No numbers or letters on any bar.

*Use:* Stacks up while the '50,000' chip counts.

### 35 · scene 39 · Darius dying in the wagon (plate): plate

```
ATTACH: R3. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: Summer 330 BC, a dusty desert road in north-eastern Iran at dawn: an abandoned covered ox-wagon with a rough leather hood, its oxen gone. Inside, half lying on the wagon floor, Darius III (the same man as R3), wounded and dying: no crown, his purple robe dusty, golden chains on his wrists (his own nobles bound him), his face pale, eyes half closed. One Macedonian soldier in a faded red tunic stands at the back of the wagon offering him water in his upturned bronze helmet, seen from behind. No blood visible: the wound is hidden under the robe.

CAMERA AND COMPOSITION: 35 mm look, eye level, beside the back of the wagon.

LIGHTING: Cool pale dawn light from the LEFT, a warm sliver of sunrise on the horizon.

COLOUR GRADE: Pale dawn palette, about 75% saturation: soft peach and rose in the sky, cool blue-grey shadows, thin mist near the ground. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Achaemenid court dress, 4th century BC: long robes with wide sleeves, trousers, soft felt tiaras or hoods tied under the chin, gold torques with animal-head ends, gold bracelets and earrings, curled beards. No turbans, no Arab, Ottoman or Mughal dress, no Islamic ornament. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no blood, no gore, no crown; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Darius matches R3 (beard, face).
- No blood visible.

*Use:* Inset card on 'Satrap मार देता है'.

---

## 9. भारत (scenes 43–46)

### 36 · scene 44 · Massaga, the fort in the Swat valley (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The fortress of Massaga in the Swat valley (in the hills of today's north-west Pakistan), 327 BC: a strong town wall of large rough-cut stones at the base and mud-brick above, with square timber-framed towers, standing on a rise; steep green-and-brown mountains behind; the Swat river below; a deep ditch in front of the wall; dust in the air; spent arrows stuck in the ground; a wooden siege tower of the attackers in the left distance. The top of the wall in the centre-right is EMPTY (the defenders are a separate layer).

CAMERA AND COMPOSITION: 35 mm look, low angle from the bottom of the ditch, looking up at the wall.

LIGHTING: Afternoon sun from the LEFT, dusty air.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian towns of the 4th century BC: houses of mud-brick and rough rubble stone with flat earthen roofs or thatch, wooden beams, balconies and doors, narrow lanes; town walls of mud-brick and stone with wooden palisades and gates. No stone temples, no temple towers, no stupas, no domes, no pointed arches, no minarets, no Mughal or Rajput forts, no glass windows. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no stone temple, no domes, no medieval castle battlements, no people on the wall top; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Wall of rough stone and mud-brick with timber, not a European castle.
- Wall top in the centre-right empty.

*Use:* Plate under 37.

### 37 · scene 44 · the women of Massaga fight on (cut-out): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Eight women of Massaga (the Assakenoi, 327 BC) on a section of wall top (the wall top is part of the cut-out), fighting: they hold their fallen men's round hide shields and spears; two throw javelins, one draws a bow, the others brace shields; long dark hair tied back, faces determined and fierce; long dresses of undyed and indigo cotton with long scarves wrapped round the waist and tied back for fighting; silver earrings and bangles; dust on their clothes. Seen from below and from the front at three-quarters, full body. Each face an original face, not resembling any actor, celebrity, statue or famous painting; every face different.

CAMERA AND COMPOSITION: 35 mm look, low angle from below the wall.

LIGHTING: Afternoon sun from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no gore, no men, no modern clothes, no marks on foreheads; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Eight women, eight different faces.
- Five fingers, weapons held properly.

*Use:* Layer on the wall of 36.

### 38 · scene 44 · the arrow in the ankle (macro plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: Extreme close-up of a man's lower right leg in battle: a bronze greave over the shin, a leather sandal-boot laced up to the ankle, and an Indian cane arrow (long cane shaft, iron head, brown feathers) stuck through the leather just above the ankle bone at a steep angle; dust swirling. No blood and no open wound visible, only the arrow through the leather. Background: dry dusty ground and a blurred stone wall.

CAMERA AND COMPOSITION: 100 mm macro look, very shallow depth of field, camera at ankle height.

LIGHTING: Afternoon sun from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no blood, no gore, no face; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- One arrow, one leg; no blood.

*Use:* STROBE page on 'टख़ने में'; matches F01c's look.

### 39 · scene 45, 58 · Ambhi (portrait card): portrait card

```
ATTACH: R10. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: The same man as R10: neat white turban with the thin gold band, short trimmed beard, gold earrings, white cotton with the saffron-and-indigo border; a careful, calculating half-smile.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing LEFT.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no crown, no plume, no marks on the forehead; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Same face as R10; clearly not Porus.

*Use:* Name card `आम्भी, तक्षशिला`.

### 40 · scene 45 · Taxila, 326 BC (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: Taxila (Takshashila) in 326 BC, on the site now called the Bhir Mound near today's Islamabad, seen from the air: a crowded town of irregular, winding lanes; houses of rough rubble stone and mud plaster with flat earthen roofs, wooden doors and small courtyards with wells; open shop fronts with cloth, pots and grain; a small stream nearby and low green hills around; under one large tree at the edge of town, a teacher in white sits with a small group of students (tiny figures).

CAMERA AND COMPOSITION: Aerial, about 60 m up, 28 mm look, 30° downward angle.

LIGHTING: Morning sun from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian towns of the 4th century BC: houses of mud-brick and rough rubble stone with flat earthen roofs or thatch, wooden beams, balconies and doors, narrow lanes; town walls of mud-brick and stone with wooden palisades and gates. No stone temples, no temple towers, no stupas, no domes, no pointed arches, no minarets, no Mughal or Rajput forts, no glass windows. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no stupas or monasteries (they came later), no Greek grid city, no domes, no stone temples; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Irregular lanes of rubble-stone houses, not a neat grid.
- No stupas.

*Use:* DIVE to Taxila; the Gandhara city icon builds over it.

### 41 · scene 45 · Ambhi's gifts reach Alexander's camp (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: Spring 326 BC: a long procession of gifts from King Ambhi crossing a dusty plain toward Alexander's camp of leather tents with Macedonian pikes stacked upright: thirty war elephants with red-and-white cloth caparisons and mahouts, a big herd of humped white oxen and fat-tailed sheep, horsemen in white turbans, porters carrying wooden chests of silver on poles; Macedonian soldiers watching from the edge of the camp. All figures small, no readable faces, no single hero.

CAMERA AND COMPOSITION: 28 mm look, high angle from about 20 m up, the procession running diagonally from the lower right to the camp at upper left.

LIGHTING: Afternoon sun from the LEFT, golden dust.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on the elephant; the tusks may carry plain iron caps. Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft. Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no howdahs, no camels, no flags with writing; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Elephants with two tusks each and no towers.
- Humped oxen.

*Use:* 2.5D plate on 'तोहफ़े दिए'.

### 42 · scene 46 · Porus's court receives the envoy (plate): plate

```
ATTACH: R2. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The court of King Porus in 326 BC, a high timber hall: thick carved wooden pillars painted red and ochre, a wooden ceiling, plastered mud-brick walls, light falling through high openings, cotton hangings. Porus (the same man as R2: white turban, gold ear ornaments, gold collar, quilted armour) sits upright on a raised wooden throne under a white cotton canopy, one hand on his knee, looking straight ahead at the open floor in front of him (the envoy is a separate layer); guards with tall bamboo bows stand on both sides; a few courtiers in white.

CAMERA AND COMPOSITION: 35 mm look, eye level, from the middle of the hall floor, Porus on the centre line.

LIGHTING: Warm daylight from high openings on the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Indian towns of the 4th century BC: houses of mud-brick and rough rubble stone with flat earthen roofs or thatch, wooden beams, balconies and doors, narrow lanes; town walls of mud-brick and stone with wooden palisades and gates. No stone temples, no temple towers, no stupas, no domes, no pointed arches, no minarets, no Mughal or Rajput forts, no glass windows. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no stone temple pillars, no domes, no Mughal arches, no marks on foreheads, no animal skins; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Porus matches R2.
- Timber hall, not a Mughal palace.

*Use:* Plate under 43 for the message and the reply.

### 43 · scene 46 · the Macedonian envoy, from behind (foreground layer): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: A Macedonian envoy seen from behind and slightly to his right, full body, standing with his right arm stretched out as he delivers a message; a short white cloak, a wide-brimmed traveller's hat (petasos) hanging on his back by its cord, a plain wooden herald's staff in his left hand, leather boots. No face visible.

CAMERA AND COMPOSITION: 35 mm look, camera at waist height behind him.

LIGHTING: Warm daylight from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no armour, no weapon, no face; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Back to camera; staff in the left hand.

*Use:* Foreground layer on 42.

---

## 10. Jhelum की वो रात (scenes 47–61)

### 44 · scene 48 · an Indian four-horse war chariot (cut-out): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: One Indian war chariot of 326 BC in side view moving LEFT at a trot: a large plain wooden car on two big spoked wheels, drawn by FOUR horses side by side, carrying six men: two drivers at the front holding the reins, two archers with tall bamboo bows, two shield-bearers with long, narrow hide shields; all in white cotton and white turbans.

CAMERA AND COMPOSITION: 50 mm look, camera at the wheel hub's height, side view.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian chariots of the Punjab, 326 BC: a large, plain wooden car on two big spoked wheels, drawn by FOUR horses side by side, carrying up to six men (two shield-bearers, two archers, two drivers who also fight). No ornate gold, no canopy, no scythes. Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no scythes, no canopy, no gold, no flags; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Four horses (16 legs), two wheels, six men.
- No scythes on the wheels.

*Use:* Icon row '300 रथ' and the mud scene.

### 45 · scene 48 · an Indian archer drawing his bamboo longbow (cut-out): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: One Indian archer of 326 BC, full body, side view facing LEFT, drawing a huge bamboo longbow as tall as himself: the lower tip of the bow rests on the ground and his LEFT foot presses on it to brace it (as Arrian describes), the cane arrow (over a metre long, iron head) drawn back to his ear; white cotton dhoti and upper cloth, white turban, a quiver of long arrows on his back, barefoot, gold earrings.

CAMERA AND COMPOSITION: 50 mm look, camera at chest height, side view.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no short recurve bow, no armour, no marks on the forehead; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Bow as tall as the man, its tip on the ground under his foot.
- Five fingers on the drawing hand.

*Use:* Icon row '30,000 पैदल'.

### 46 · scene 48 · an Indian horseman (cut-out): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: One Indian cavalryman of 326 BC, side view facing LEFT at a canter, on a lean bay horse with a white cotton saddle cloth and a plain leather bridle; he holds two javelins and a small round hide shield; white turban, white cotton tunic, bare legs.

CAMERA AND COMPOSITION: 50 mm look, camera at the horse's shoulder height.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no stirrups, no saddle frame, no curved sword; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- No stirrups.
- Four legs in a natural canter.

*Use:* Icon row '4,000 घुड़सवार'.

### 47 · scene 50 · Craterus (portrait card): portrait card

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: Craterus, a Macedonian general about 45; an original face, not resembling any actor, celebrity, statue or famous painting. Tall, handsome and broad-shouldered, clean-shaven, short dark-brown hair, a strong jaw; a confident, disciplined look; a white linen cuirass with bronze shoulder-pieces and a dark-red cloak with a purple border.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing LEFT.

LIGHTING: Cool night-blue key from the LEFT with a warm torch rim from the right.

COLOUR GRADE: Night storm palette, about 50% saturation: a deep blue-grey night with a cold blue-white key; warm orange appears only where a torch, lamp or fire is described. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no helmet, no beard, no Roman armour; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Clean-shaven; clearly different from Coenus and Cleitus.

*Use:* Name card on the decoy camp.

### 48 · scene 52 · Porus's son (portrait card): portrait card

```
ATTACH: R2. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: Porus's son, a young prince of about 20, with a clear family likeness to Porus in R2 (the same brows, nose and build) but younger and slimmer, with only a short, light black beard; a white turban, gold ear ornaments, quilted cotton armour, a bow across his back; a brave, eager look.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing RIGHT.

LIGHTING: Grey morning light from the LEFT.

COLOUR GRADE: Grey overcast palette, about 70% saturation: muted browns, dull greens and stone greys under flat, soft, shadowless light. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no crown, no marks on the forehead; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Looks related to Porus, but clearly a young man.

*Use:* Small medallion; gets the red X.

### 49 · scene 55 · Coenus (portrait card): portrait card

```
ATTACH: R11. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: The same man as R11 (grey hair, grey stubble, chin scar), no helmet, the dented bronze cuirass and faded red cloak; a calm, determined commander's look.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing RIGHT.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no helmet, no Roman armour; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Same face as R11.

*Use:* Name card on the flank attack.

### 50 · scene 57 · the battlefield late in the day (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The battlefield on the east bank of the Jhelum late in the battle, summer 326 BC: a wide, flat plain of wet sand and mud under breaking storm clouds; smoke and dust hang in the air; broken pikes, dropped hide shields and an overturned chariot with a broken wheel in the mud; far away, dark masses of fighting troops and the shapes of elephants veiled in dust; puddles reflecting the light. The centre is OPEN (Porus on his elephant is a separate layer).

CAMERA AND COMPOSITION: 28 mm look, camera low at about 1 m.

LIGHTING: Low sun from the LEFT breaking through the clouds: golden rim light on the dust.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no bodies close up, no blood, no flags with writing; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Centre open; no close-up bodies.

*Use:* Plate under 51 and 52.

### 51 · scene 57 · Porus on his elephant, wounded and upright (hero cut-out): cut-out layer

```
ATTACH: R2, E01. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: King Porus (the same man as R2) sits tall and upright on the back of his huge war elephant (the same style as E01: red-and-white caparison with bronze bells, iron-capped tusks), the mahout in front of him on the neck. Porus is wounded in his RIGHT shoulder: it is bound with a torn white cloth stained dark (no running blood); he holds his right arm close to his body and grips a long javelin upright in his LEFT hand; his face calm, proud and unafraid. The elephant stands firm, trunk curled, three-quarter view facing LEFT. Porus is far bigger than the mahout (he was about 2.3 m tall).

CAMERA AND COMPOSITION: 35 mm look, camera low at the elephant's knee height, looking up.

LIGHTING: Low golden sun from the LEFT.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on the elephant; the tusks may carry plain iron caps. Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft. Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no howdah, no tower, no blood running, no second rider besides the mahout; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- TWO tusks only.
- Wound on the RIGHT shoulder; javelin in the LEFT hand.
- Porus matches R2.

*Use:* 2.5D hero on 50 with smoke layers.

### 52 · scene 57 · broken pikes, shields and arrows (foreground layer): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: A low foreground band across the whole width of the image: broken Macedonian pike shafts (very long wooden poles snapped into pieces), two dropped long, narrow hide shields, a bronze helmet lying on its side, and a tangle of cane arrows stuck in mud clumps, seen from very low at ground level. No people.

CAMERA AND COMPOSITION: 24 mm look, camera almost on the ground.

LIGHTING: Low golden sun from the LEFT.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no bodies, no blood, no modern objects; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Objects only, no body parts.

*Use:* Foreground parallax layer on 50.

### 53 · scene 58 · Ambhi rides up with the message (cut-out): cut-out layer

```
ATTACH: R10. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Ambhi (the same man as R10) riding toward the RIGHT at a nervous trot on his bay horse with the red saddle cloth, full body with the horse, three-quarter side view; he leans back a little and raises his right hand palm out in a gesture of peace; his face anxious.

CAMERA AND COMPOSITION: 50 mm look, camera at the horse's shoulder height.

LIGHTING: Low golden sun from the LEFT.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no stirrups, no weapon drawn; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Same face as R10.
- No stirrups.

*Use:* Token approaches Porus.

### 54 · scene 58 · Porus turns his elephant on Ambhi (hero cut-out): cut-out layer

```
ATTACH: R2, E01, 51. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Porus (the same man as R2) on his war elephant (the same style as E01: red-and-white caparison with bronze bells, iron-capped tusks; the same elephant and rider as image 51), the elephant turning sharply to the LEFT, trunk raised, ears spread; Porus, his right shoulder bound in the stained cloth, rises and hurls a javelin with his LEFT arm toward the left, his face full of fury and contempt; the mahout on the neck leaning into the turn.

CAMERA AND COMPOSITION: 35 mm look, camera low, three-quarter front view.

LIGHTING: Low golden sun from the LEFT.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on the elephant; the tusks may carry plain iron caps. Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft. Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no howdah, no blood, no extra riders; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- TWO tusks.
- Javelin thrown with the LEFT arm.

*Use:* On 'भाला चलाने के लिए हाथी मोड़ देता है'.

### 55 · scene 59 · the field at sunset (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The edge of the battlefield by the Jhelum at sunset, 326 BC: flat sandy ground; the wide river behind, shining dull gold; the storm clouds clearing in the west; a few elephants standing far off in silhouette; Macedonian soldiers in small groups resting on their pikes (small, no faces); smoke from distant fires. The middle ground is OPEN (two figures stand there as layers).

CAMERA AND COMPOSITION: 35 mm look, camera slightly low, at about 1.2 m.

LIGHTING: Setting sun low on the LEFT, strong warm rim light.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no bodies, no blood; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Middle ground open.

*Use:* Plate under 56 and 57.

### 56 · scene 59 · Porus stands before Alexander (hero cut-out): cut-out layer

```
ATTACH: R2. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: King Porus (the same man as R2) standing upright, full body, three-quarter front view facing LEFT; very tall (about 2.3 m, a head and a half taller than an ordinary man) and broad; his right shoulder wounded and bound with a torn white cotton cloth stained dark; dust on his armour and white clothes; no weapon, his hands open at his sides; chin raised, looking slightly DOWN at someone in front of him with calm, unbroken pride.

CAMERA AND COMPOSITION: 35 mm look, camera LOW at his waist height looking up, to show his height.

LIGHTING: Setting sun from the LEFT lighting his face, warm rim on the right edge.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no chains, no kneeling, no running blood, no crown; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Standing tall, not kneeling or bowed.
- Face matches R2.

*Use:* Hero on 55; the camera pushes in on him, not Alexander.

### 57 · scene 59 · Alexander looks up at Porus (cut-out): cut-out layer

```
ATTACH: R1. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Alexander (the same man as R1, age 30), full body, seen from behind and from his left side (three-quarter back view), facing RIGHT toward someone much taller in front of him; he looks UP, head tilted back; his right hand rests on his sword hilt, his left hand open in a questioning gesture; white linen cuirass with bronze scale panels, a dusty purple cloak, no helmet, windswept hair.

CAMERA AND COMPOSITION: 35 mm look, camera at the same low height as image 56.

LIGHTING: Setting sun from the LEFT, rim light on his left side and hair.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no crown, no helmet, no other people; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- He looks UP (Porus is taller).
- Same man as R1.

*Use:* Layer facing 56 on 55.

### 58 · scene 61 · Bucephalus dies by the Jhelum (plate): plate

```
ATTACH: R1, R8. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: Dusk on the bank of the Jhelum after the battle, 326 BC: the old black war horse Bucephalus (the same horse as R8, now about 30 years old: grey hairs round the eyes and muzzle, thinner) lies on his side on the sandy riverbank, head on the ground, eyes half closed, breathing his last; Alexander (the same man as R1, age 30) kneels by his head, one hand on the horse's neck and the other on the white star on its forehead, his head bowed in grief; behind them the wide river reflects the dusk sky; a few soldiers stand far back with heads lowered (small, no faces). No blood, no wounds visible.

CAMERA AND COMPOSITION: 35 mm look, camera low at the kneeling height, side view.

LIGHTING: Soft warm dusk light from the LEFT, a glowing sky behind.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no blood, no wounds, no saddle, no stirrups; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Four horse legs; one white star on the forehead.
- No blood.

*Use:* The Bucephalus medallion greys; 2.5D on 'दम तोड़ देता है'.

---

## 11. हौसला टूट गया (scenes 62–68)

### 59 · scene 64 · worn out: a torn tunic, a blunt sword, a spent horse (props): prop

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Each object sits fully inside the frame with empty grey around it; when there are several objects they stand well apart, not touching or overlapping. Crisp, clean edges. A soft contact shadow directly under each object is fine; no other shadows.

SUBJECT: THREE separate subjects, well apart. (1) A soldier's off-white wool tunic rotted and torn into rags, mud-stained, full of holes, laid flat. (2) A short Greek sword (xiphos) lying flat: its leaf-shaped iron blade notched, chipped and dull, with rust spots, the leather grip worn through. (3) An exhausted army horse standing with its head hanging low, ribs showing, a ragged saddle cloth, full body side view; its unshod hooves worn down, chipped and split at the edges (no horseshoes).

CAMERA AND COMPOSITION: 50 mm look, three-quarter view, camera slightly above the tunic and sword, at shoulder height for the horse.

LIGHTING: Flat grey monsoon light from the LEFT.

COLOUR GRADE: Cold monsoon palette, about 65% saturation: wet greys, mud browns, dark olive greens and faded reds; every surface wet and reflecting the grey sky. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no blood, no horseshoes, no stirrups; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Three separate subjects, not touching.
- Horse: four legs, worn hooves, no horseshoes.

*Use:* The three icons that grey out on 'फट चुके… घिस चुके… कुंद'.

### 60 · scene 65 · Coenus steps out of the ranks in the rain (hero cut-out): cut-out layer

```
ATTACH: R11. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Coenus (the same man as R11), full body, three-quarter front view facing RIGHT (toward Alexander), one step forward out of the ranks, his helmet under his left arm, his right hand open and raised a little as he speaks; soaked by rain: wet hair flat on his head, water dripping from his cloak and armour, a few drops on his face; tired, sorrowful and honest.

CAMERA AND COMPOSITION: 50 mm look, camera at chest height.

LIGHTING: Cold grey overcast light from the LEFT.

COLOUR GRADE: Cold monsoon palette, about 65% saturation: wet greys, mud browns, dark olive greens and faded reds; every surface wet and reflecting the grey sky. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no rain streaks drawn on the grey background (I add rain in the edit), no shield; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Same face as R11.
- Background stays clean grey.

*Use:* Hero on B01a with the B01b ranks behind him.

### 61 · scene 66 · Alexander's tent at night in the rain (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: Alexander's tent at night in the monsoon by the Beas, 326 BC: a large rectangular tent of heavy dark-red leather and wool on wooden poles, its door flap closed, warm oil-lamp light glowing through gaps in the flap and through the cloth; heavy rain falling, puddles reflecting the glow; two Macedonian guards with long pikes stand still on either side of the door, soaked, heads bowed (side view, no readable faces); other dark tents behind; mud.

CAMERA AND COMPOSITION: 35 mm look, eye level, about 15 m from the tent, the tent centred.

LIGHTING: Warm lamp glow from inside the tent; cold blue night light from the LEFT.

COLOUR GRADE: Night storm palette, about 50% saturation: a deep blue-grey night with a cold blue-white key; warm orange appears only where a torch, lamp or fire is described. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no person visible inside the tent, no modern tent; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Flap closed; lamp glow only.

*Use:* Fixed camera for the three day ticks.

### 62 · scene 66 · the sacrifice smokes black in the rain (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: A Greek stone altar on the bank of the Beas in heavy grey monsoon rain, 326 BC: a waist-high rectangular block of rough stone with a fire on top; the fire struggles in the rain and gives off thick BLACK smoke that bends low over the ground instead of rising; a bronze offering bowl and a bundle of laurel on the stones beside it; in the background, the blurred shapes of soldiers watching in the rain (backs, no faces) and the grey river.

CAMERA AND COMPOSITION: 50 mm look, camera low at the altar's height.

LIGHTING: Flat grey light from the LEFT; orange glow from the fire.

COLOUR GRADE: Cold monsoon palette, about 65% saturation: wet greys, mud browns, dark olive greens and faded reds; every surface wet and reflecting the grey sky. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no animal, no blood, no priest's face, no statues; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Black smoke bending low.

*Use:* On 'संकेत बुरे आते हैं'.

### 63 · scene 67 · the twelve altars on the Beas (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: Twelve huge stone altars standing in a long line along the high bank of the Beas river, 326 BC, at dusk after rain: each altar a massive stepped block of rough sandstone as tall as a tower (Arrian says as high as the greatest towers), fires burning on top of the nearest ones; the line curves away along the bank into the distance; the swollen brown river on the right; on the far left, the army leaving westward in small marching columns (tiny, no faces); dark clouds with a break of orange light.

CAMERA AND COMPOSITION: 28 mm look, low angle from the bank near the first altar.

LIGHTING: Dusk light from the LEFT through the break in the clouds.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no statues, no temples, no writing on the altars; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Exactly twelve altars (count them).
- No text.

*Use:* The altar icons rise into this plate.

### 64 · scene 67 · giant's arms left behind (props): prop

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Each object sits fully inside the frame with empty grey around it; when there are several objects they stand well apart, not touching or overlapping. Crisp, clean edges. A soft contact shadow directly under each object is fine; no other shadows.

SUBJECT: THREE separate objects, made unusually large and crude, as if for giants: (1) a bronze breastplate of the Greek muscled kind, thick and heavy; (2) a horse's bit with big bronze cheek-pieces and an iron mouthpiece; (3) a tall wooden manger (a feeding trough on high wooden legs).

CAMERA AND COMPOSITION: 50 mm look, three-quarter view, slightly above.

LIGHTING: Soft warm dusk light from the LEFT.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no people, no modern metal; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Three separate objects.

*Use:* Placed beside a normal soldier token for scale in code.

---

## 13. 32 साल (scenes 71–73)

### 65 · scene 71 · the royal bedchamber in Babylon (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: A bedroom in Nebuchadnezzar's palace in Babylon, June 323 BC, at night: thick plastered walls with panels of glazed brick showing stylised palm trees and rosettes in blue, yellow and white; a large bed with carved wooden legs and white linen sheets on the centre-right (EMPTY: the king is a separate layer); bronze oil lamps on stands; thin incense smoke; on the left a doorway to a dark corridor with flickering torchlight.

CAMERA AND COMPOSITION: 35 mm look, eye level, from a corner of the room.

LIGHTING: Warm oil lamps by the bed; torchlight from the doorway on the LEFT.

COLOUR GRADE: Oil-lamp interior palette, about 75% saturation: warm amber and honey light falling off into deep brown shadows that keep their detail. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Babylon in the 4th century BC: massive mud-brick walls, the Ishtar Gate faced with deep-blue glazed bricks bearing rows of yellow-and-white bulls and dragons in low relief, stepped crenellations, the stepped ziggurat Etemenanki, the Euphrates lined with date palms. No domes, no pointed arches, no minarets, no mosques. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no people, no domes, no Islamic patterns, no writing on the walls; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- The bed is empty.
- No Arabic-looking patterns.

*Use:* Plate under 66 and 67.

### 66 · scene 71 · Alexander in fever (hero cut-out): cut-out layer

```
ATTACH: R1. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Alexander (the same man as R1 at 32: lean, weather-beaten, the thin scar on the left cheekbone) lying on his back in a bed with carved wooden legs and white linen (the bed is part of the cut-out), propped on pillows, gravely ill with fever: pale, sweating, hollow cheeks, hair damp and tangled; he lifts his head slightly and looks to the LEFT with tired eyes, unable to speak; a linen sheet over him, one arm on top of the sheet.

CAMERA AND COMPOSITION: 35 mm look, three-quarter view from the foot of the bed on its left side, camera at bed height.

LIGHTING: Warm lamp light from the LEFT.

COLOUR GRADE: Oil-lamp interior palette, about 75% saturation: warm amber and honey light falling off into deep brown shadows that keep their detail. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no other people, no crown, no blood; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Same face as R1, older and ill.
- Looking LEFT toward the door.

*Use:* Hero layer; the camera slides along the line of veterans (67).

### 67 · scene 71 · the veterans file past the bed (cut-out): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: A line of seven Macedonian veterans walking slowly in single file from LEFT to RIGHT, side view, full body: grey, grizzled men in faded red tunics without armour, helmets carried under their arms, heads bowed, one wiping his eyes; worn leather sandals. Faces in profile, every face different.

CAMERA AND COMPOSITION: 50 mm look, camera at chest height, side view.

LIGHTING: Warm lamp and torch light from the LEFT.

COLOUR GRADE: Oil-lamp interior palette, about 75% saturation: warm amber and honey light falling off into deep brown shadows that keep their detail. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no weapons drawn, no young soldiers, no copies of the same face; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Seven men, seven different faces.

*Use:* Middle layer between 65 and 66.

---

## 14. सबसे ताक़तवर कौन निकला? (scenes 74–80)

### 68 · scene 74 · Ptolemy (portrait card): portrait card

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: Ptolemy I, Macedonian general and later king of Egypt, about 45; features in keeping with his coin portraits: a strong hooked nose, a prominent jutting chin, deep-set eyes under a heavy brow, thick wavy dark hair going grey, clean-shaven; a plain white cloth ribbon diadem tied round the head with the ends hanging behind; a purple cloak over a white chiton.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing RIGHT.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no Egyptian pharaoh crown, no gold crown, no beard; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Ribbon diadem, not a crown.

*Use:* Name card on Egypt.

### 69 · scene 74 · Cleopatra VII, in silhouette (portrait card): portrait card

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: Cleopatra VII, queen of Egypt, the last of Ptolemy's line, about 25; features in keeping with her coin portraits: a prominent, slightly hooked nose, a strong chin, large eyes; dark hair in the 'melon' style (braided in sections from front to back, gathered in a bun at the nape) with a broad white ribbon diadem; pearl earrings; a simple deep-blue Greek chiton. Lit mostly from BEHIND so she reads as a dark silhouette with a bright rim of light round the profile and hair; her face in soft shadow.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, profile facing RIGHT.

LIGHTING: Strong back light from behind and the LEFT; very little front light.

COLOUR GRADE: Oil-lamp interior palette, about 75% saturation: warm amber and honey light falling off into deep brown shadows that keep their detail. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no Hollywood Egyptian wig with straight bangs, no cobra crown, no heavy blue eye make-up; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Melon-braided hair and a ribbon diadem, not the film-style black bob.
- Mostly silhouette.

*Use:* End of the dotted dynasty line from Ptolemy.

### 70 · scene 75 · the Punjab plain with a passing army (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: The plain of the Punjab in 326 BC, late afternoon: flat green-and-gold fields of barley, scattered sheesham and acacia trees, a small village of mud-brick houses with thatched roofs on the left; in the middle distance a long Macedonian army column marches from left to right along a dusty track: upright pikes like a moving forest, horsemen, baggage carts, a cloud of golden dust over it (all small, no faces). Foreground: tall grass and a low mud wall on the right; the front-right area is EMPTY (a figure stands there as a layer).

CAMERA AND COMPOSITION: 50 mm look, eye level.

LIGHTING: Golden afternoon sun from the LEFT.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Indian towns of the 4th century BC: houses of mud-brick and rough rubble stone with flat earthen roofs or thatch, wooden beams, balconies and doors, narrow lanes; town walls of mud-brick and stone with wooden palisades and gates. No stone temples, no temple towers, no stupas, no domes, no pointed arches, no minarets, no Mughal or Rajput forts, no glass windows. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

DO NOT INCLUDE: no elephants, no flags with writing, no modern crops; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Front-right empty.
- Pikes upright in the column.

*Use:* Plate under 71.

### 71 · scene 75 · young Chandragupta watches the army (hero cut-out): cut-out layer

```
ATTACH: R4. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Chandragupta at about 20 (the same young man as the age-20 views of R4: top-knot, clean-shaven), full body, seen from behind and his right side (three-quarter back view), standing with arms folded, watching something in the distance to the LEFT; plain white cotton dhoti and upper cloth, a dagger on a leather belt, barefoot; his face in profile: alert, thoughtful, intense.

CAMERA AND COMPOSITION: 50 mm look, camera at chest height.

LIGHTING: Golden afternoon sun from the LEFT lighting his profile.

COLOUR GRADE: Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows with a slight blue tint, dust glowing where the sun backlights it. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no crown, no gold, no moustache, no marks on the forehead; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Young (about 20), matches R4's young views.

*Use:* Rises out of the Punjab plate on 'एक जवान'.

### 72 · scene 76 · Chanakya (portrait card): portrait card

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: Chanakya (Kautilya), the teacher and strategist, about 50; an original face, not resembling any actor, celebrity, statue or famous painting. Thin and wiry; dark-brown skin; a shaved head with a single long tuft of hair at the crown, left loose; a lined, intense face, hollow cheeks, short grey stubble; sharp, piercing, unblinking eyes; a plain undyed cotton upper cloth over the shoulders.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing LEFT.

LIGHTING: Warm oil-lamp light from the LEFT.

COLOUR GRADE: Oil-lamp interior palette, about 75% saturation: warm amber and honey light falling off into deep brown shadows that keep their detail. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no marks on the forehead, no sacred thread, no beads, no jewellery, no religious symbols; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- No forehead marks or religious symbols (house rule).
- Shaved head with one tuft.

*Use:* Name card on 'Chanakya'.

### 73 · scene 76 · Chanakya and Chandragupta plan (plate): plate

```
ATTACH: R4, 72. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: Night, about 322 BC, a plain room of mud-brick with a wooden door: Chanakya (the same man as image 72) and the young Chandragupta (the same man as R4, about 22, clean-shaven, top-knot) kneel on a mat on opposite sides of a large painted cloth spread on the floor, a map drawn only with lines: rivers in ochre, hills in black, no writing; small clay tokens and pebbles placed on it; an oil lamp between them lights their faces from below; Chanakya points at a spot, Chandragupta leans in, listening, one fist clenched.

CAMERA AND COMPOSITION: 35 mm look, slightly high, from the side.

LIGHTING: One oil lamp on the floor between them; deep shadows behind.

COLOUR GRADE: Oil-lamp interior palette, about 75% saturation: warm amber and honey light falling off into deep brown shadows that keep their detail. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: NO letters or writing on the cloth map, no forehead marks, no religious symbols; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- The cloth map has no letters.
- Both faces match their references.

*Use:* 2.5D on 'Chanakya के साथ मिलकर'.

### 74 · scene 77, 78 · the treaty on the Indus: Chandragupta and Seleucus (plate): plate

```
ATTACH: R4, R5. Keep every attached person's face, build, hair, clothes and colours exactly as in the attached image(s); change only what this prompt describes.

STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: About 303 BC, the treaty on the bank of the Indus: in an open-sided pavilion of white cotton cloth on carved wooden poles, Chandragupta Maurya (the same man as R4 at 37, as emperor: high white turban with a jewelled gold band, gold collar) stands on the LEFT and Seleucus (the same man as R5: white ribbon diadem, bronze cuirass, dark-red cloak) on the RIGHT; they clasp right hands over a low wooden table. Behind Chandragupta: Mauryan guards with tall bamboo bows and a row of war elephants. Behind Seleucus: Macedonian officers and pikemen. Chandragupta stands relaxed and upright; Seleucus is stiff and tight-lipped. The wide Indus in the background.

CAMERA AND COMPOSITION: 35 mm look, eye level, side-on to the handshake.

LIGHTING: Afternoon sun from the LEFT.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on the elephant; the tusks may carry plain iron caps. Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft.

DO NOT INCLUDE: no writing on the table or cloth, no howdahs, no flags with writing; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Right hands clasped.
- Faces match R4 (37) and R5.
- Elephants with two tusks.

*Use:* Versus card, then the G02 seal stamps on 'समझौता'.

### 75 · scene 79 · Megasthenes (portrait card): portrait card

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey around it. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. Crisp edges on hair and beard so it can be cut out.

SUBJECT: Megasthenes, the Greek ambassador at the Maurya court, about 50; an original face, not resembling any actor, celebrity, statue or famous painting. A lean scholar with a short, neat grey beard, receding grey hair, observant eyes and a slight, curious smile; a light blue-grey himation over a white chiton.

CAMERA AND COMPOSITION: 85 mm portrait look, eye level, three-quarter view facing LEFT.

LIGHTING: Warm late-morning sunlight from the LEFT (key light), soft bounce fill from the right; the right side of each face and body falls into gentle shadow.

COLOUR GRADE: Natural late-morning daylight palette, slightly desaturated (about 80% of real-life saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm highlights, neutral mid-tones, very slightly cool shadows. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no armour, no crown; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- A scholar, not a soldier.

*Use:* Name card on 'Megasthenes'.

### 76 · scene 79 · Pataliputra's wooden wall on the Ganga (plate): plate

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling the whole frame edge to edge.

SUBJECT: Pataliputra, capital of the Maurya empire, about 300 BC, seen from the air above the Ganga: a long city on the south bank of the wide river, enclosed by a massive wall of tall wooden posts (a timber palisade) with wooden watch-towers at regular, close intervals and big wooden gateways, and a broad water-filled moat in front; inside, dense houses with tiled and thatched roofs and a large timber palace hall with many wooden pillars in the centre; boats on the Ganga; morning mist on the water.

CAMERA AND COMPOSITION: Aerial, about 300 m up, 24 mm look, 30° downward angle, the wall running diagonally from the lower left to the upper right.

LIGHTING: Morning sun from the LEFT.

COLOUR GRADE: Pale dawn palette, about 75% saturation: soft peach and rose in the sky, cool blue-grey shadows, thin mist near the ground. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Indian towns of the 4th century BC: houses of mud-brick and rough rubble stone with flat earthen roofs or thatch, wooden beams, balconies and doors, narrow lanes; town walls of mud-brick and stone with wooden palisades and gates. No stone temples, no temple towers, no stupas, no domes, no pointed arches, no minarets, no Mughal or Rajput forts, no glass windows. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

DO NOT INCLUDE: no stone wall, no domes, no temples, no stupas; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- The city wall is WOOD with many towers.
- A moat in front.

*Use:* DIVE to Pataliputra; chips 14 km / 570 / 64.

### 77 · scene 79 · travellers at the city gate (foreground layer): cut-out layer

```
STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no over-sharpening, no HDR look.

FORMAT: one single image, 16:9 landscape, the largest size available. BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it. The whole subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so it can be cut out. No motion blur (I add the motion in the edit).

SUBJECT: Travellers walking away from the camera, seen from behind: an ox-cart with solid wooden wheels loaded with grain sacks, pulled by two humped white oxen; a man walking beside it with a stick; two women carrying clay pots on their heads; a man leading a donkey; white and undyed cotton clothes; full bodies.

CAMERA AND COMPOSITION: 35 mm look, camera at waist height behind them.

LIGHTING: Morning sun from the LEFT.

COLOUR GRADE: Pale dawn palette, about 75% saturation: soft peach and rose in the sky, cool blue-grey shadows, thin mist near the ground. Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, no lens flare (I add the vignette in the edit).

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

DO NOT INCLUDE: no faces, no modern objects, no marks on foreheads; no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple geometric patterns; no border or frame, no split panels, no collage, no extra people beyond those described.
```

**Check before you accept:**
- Oxen with humps, four legs each.

*Use:* Foreground layer for the push to the gate.
