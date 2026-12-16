# What if Germany won WW2: cast and background prompts (3D puppet style)

For the creator's VO (Dec 16, 114.3 s). Every character is drawn once by GPT, in the style of the approved
dictator drawing (C01), and then built in 3D from code (`tools/hitler3d`: build, rig, animate). No pose sheets:
one clean standing drawing per character is all the 3D build needs. Poses, faces and acting are done in the rig.

## How to generate

1. Start each GPT chat by attaching the approved dictator drawing (C01) and saying: "Match the art style of
   this image exactly." Then paste the STYLE block, then one character prompt.
2. One character per image. Portrait 2:3 (1024x1536). Download the PNG at full size and upload it to the Drive
   folder with the character's code in the name (`C04_tommy.png`).
3. If a result has text, a logo, a symbol or a second figure, regenerate. Do not fix it in an editor.

## STYLE block (paste before every character prompt)

```text
Style: cel-shaded cartoon caricature, exactly like the attached image. Thick, even black ink outline around
every shape. Flat colour with one shade tone and one highlight, plus fine diagonal pen hatching only inside
the shadows. A warm orange rim light from behind on the left edge of the figure and a cool blue-grey rim light
on the right edge. Muted, slightly dusty colours.
Proportions: a huge round head (about 40% of the full height), a small chunky body, thin black stick arms and
stick legs (single thick ink lines, no flesh), cartoon hands with five fingers, big chunky boots or shoes.
Pose: full body from the top of the head to the feet, standing upright and still, three-quarter view, body
and head turned about 30 degrees toward the viewer's right, centred, feet near the bottom with a little space
below them. Arms hang slightly away from the body so the clothes' outline is clear, hands open and relaxed,
all five fingers visible.
Background: a plain dusty purple-to-navy gradient with a soft vignette and a soft dark oval shadow under the
feet. Nothing else.
No text, no letters, no logos, no flags, no insignia, no badges with symbols, no props in the hands.
```

## Cast (what the VO needs)

Where each one works (times on the VO): it is a guide for the build order; the acting is planned per shot later.

| Code | Character | On screen | VO lines (time) |
|---|---|---|---|
| C01 | The Dictator | most of the video | done (built and rigged) |
| C02 | Fritz, German soldier | Soviet front, summer and winter; split Reich | 19.8-24.4, 35.1-37.9, 99-108 |
| C03 | Ivan, Soviet soldier | Soviet front | 19.8-24.4, 35.1-37.9 |
| C04 | Tommy, British soldier | Dunkirk escape, then trapped | 25.0-28.1, 38.5-40.8, 52.8-54.9 |
| C05 | Royal Navy captain | the Channel | 47.0-57.5 |
| C06 | Uncle Sam | war on America, America stays out | 28.1-32.1, 41.3-46.6 |
| C07 | Winston Churchill | Dunkirk, "if Britain had fallen" | 25.0-28.1, 68.2-69.2 |
| C08 | Netaji Subhas Chandra Bose | India section (respectful) | 72.4-76.9 |
| C09 | Azad Hind Fauj soldier | India section (respectful) | 72.4-76.9 |
| C10 | Roman emperor (117 AD) | the Rome precedent | 84.1-95.5 |
| C11a-d | Peoples of the Roman Empire | "different people, different languages" | 88.7-91.2 |
| C12 | The Cameraman (running gag) | "pan the camera", "pull the camera back" | 59.8-61.6, 77.6-80.5 |
| C13 | Resistance fighter | "resistance, freedom movements" | 104.9-106.5 |

Not needed as new drawings (done in the 3D rig and in code): the two Reichs (the dictator splits into two
copies, East and West), the "rots from inside" gag (cobwebs and dust on the East copy), oil and money (props),
every map, the globe, the WHAT/HOW dial, stamps, boats and ships (props built in code).

## Character prompts

### C02 · Fritz, the German soldier

```text
Character: a young German army private of 1941, the everyman soldier, slightly nervous. Field-grey wool
tunic with four patch pockets and plain buttons, dark collar, black leather belt with a plain square buckle,
plain grey steel helmet (round, flared at the neck) with no decals, grey trousers tucked into black jackboots.
Face: big worried eyes under the helmet's rim, a small upturned nose, a thin mouth, rosy cheeks.
Colours: field grey #6F6E5C, collar #3E4A3A, belt and boots near-black.
```

### C03 · Ivan, the Soviet soldier

```text
Character: a sturdy Soviet Red Army private of 1941, stubborn and unimpressed. Khaki-olive pullover tunic
(gymnastyorka) with a stand-up collar and a short button placket, a brown leather belt with a plain buckle,
a soft side cap (pilotka) with no badge, baggy olive trousers tucked into tall brown boots, a rolled grey
greatcoat worn across one shoulder like a sash.
Face: broad, square jaw, thick eyebrows, a big potato nose, a flat stubborn mouth, stubble.
Colours: tunic #8A8455, cap the same, boots #5A3E2B, greatcoat roll #7C7A78.
```

### C04 · Tommy, the British soldier

```text
Character: a skinny British army private of 1940, cheerful but a bit hopeless. Khaki battledress blouse
with two breast pockets and a short waist band, khaki trousers with a big map pocket on one thigh, canvas
gaiters over black ankle boots, a flat round "soup bowl" steel helmet tilted slightly, a canvas webbing belt
with two small pouches.
Face: long face, big ears sticking out from under the helmet, a big hopeful grin with buck teeth, freckles.
Colours: khaki #8B7A4E, webbing #B8A878, helmet #6B6A4A.
```

### C05 · The Royal Navy captain

```text
Character: a proud Royal Navy captain of 1940, stiff and old-fashioned. Dark navy double-breasted jacket with
two rows of gold buttons and gold rings on the cuffs, a white shirt and black tie, navy trousers, black shoes,
a white-topped peaked cap with a plain gold oval badge (no emblem in it).
Face: a magnificent bushy white beard and moustache, a red nose, small squinting eyes, one eyebrow raised.
Colours: navy #1F2A44, gold #C9A23A, cap top white.
```

### C06 · Uncle Sam

```text
Character: Uncle Sam, the classic American personification, tall and lanky (the tallest of the cast, but the
same huge-head style). Tall top hat with a band of white stars on blue and red-and-white stripes, a blue
tailcoat, a white shirt with a red bow tie, red-and-white striped trousers, black shoes.
Face: a long white goatee, white hair, sharp eyebrows, a sly confident smile.
Colours: blue #2D3E7A, red #B23A33, white #EDE6D8.
```

### C07 · Winston Churchill

```text
Character: Winston Churchill in 1940, a stout, round, bulldog-like caricature. Black three-piece suit with a
watch chain across the waistcoat, a white shirt, a spotted dark-blue bow tie, black shoes, a black homburg
hat. An unlit cigar in his mouth (the only prop allowed).
Face: round, jowly, a bulldog frown, a bald crown under the hat, small fierce eyes.
Colours: suit #1E1E24, bow tie #2B3A6B with white dots, skin pink.
```

### C08 · Netaji Subhas Chandra Bose (real person: respectful)

```text
Character: Netaji Subhas Chandra Bose in 1943, leader of the Azad Hind Fauj, drawn with dignity and respect.
Same line and colour style as the attached image, but NOT a caricature: natural, gentle proportions for the
face (no exaggerated nose, no comic expression), a calm, determined, kind face, round wire-rimmed glasses,
clean-shaven. Khaki military uniform with a high-buttoned tunic, breast pockets, a leather Sam Browne belt,
khaki breeches, polished brown boots, a khaki peaked cap. Standing tall and composed, shoulders back.
The head can be a little smaller than the other characters (about 30% of the height).
Colours: khaki #9C8A5E, belt and boots #6B4A2E.
No flag, no badge with text or symbols.
```

### C09 · Azad Hind Fauj soldier (respectful)

```text
Character: a soldier of the Azad Hind Fauj (Indian National Army), 1944, drawn with dignity and respect.
Same line and colour style as the attached image, but NOT a caricature: natural face proportions, calm and
brave expression, a neat moustache. Khaki shirt with rolled sleeves and breast pockets, khaki shorts, long
khaki socks with puttees, brown ankle boots, a khaki slouch hat with the brim turned up on one side, a webbing
belt. Standing at ease, proud.
Colours: khaki #A08E5E, webbing #B9A97A, boots #5A3E2B.
No flag, no badge with text or symbols.
```

### C10 · The Roman emperor (117 AD)

```text
Character: a Roman emperor of 117 AD (Trajan-like), pompous and very pleased with himself. Gold muscled
breastplate over a short red tunic, a long purple cloak (paludamentum) pinned at one shoulder, a laurel
wreath on short grey hair, leather sandal-boots laced up the shins.
Face: a big Roman nose, a heavy jaw, a smug half-smile, chin up.
Colours: breastplate gold #C9A23A, cloak purple #5A2D6B, tunic red #A3342E.
```

### C11 · Peoples of the Roman Empire (four drawings, one per image)

Same STYLE block. Simple, friendly, no ethnic caricature: the difference is in clothes and colours, not in
exaggerated features. Each one stands slightly puzzled, as if hearing a language they don't speak.

```text
C11a: a Gaul farmer: checked wool trousers, a long belted tunic, a cloak, a big drooping moustache, long hair.
C11b: an Egyptian scribe: a white linen kilt and shawl, a shaved head, sandals, a reed pen behind one ear.
C11c: a Syrian merchant: a long striped robe, a head scarf, a neat beard, a small money pouch on the belt.
C11d: a Briton from the far north of the empire: a fur cape over a plain tunic, wild red hair, bare legs, wrapped shoes.
```

### C12 · The Cameraman (running gag)

```text
Character: a 1940s newsreel cameraman, eager and clumsy. Flat tweed cap worn backwards, rolled-up shirt
sleeves, a brown waistcoat, baggy trousers with braces, scuffed shoes. He stands empty-handed (the camera is
built separately).
Face: wide-eyed, a pencil behind one ear, a big gap-toothed grin, one eye squinting as if looking through a
viewfinder.
Colours: cap #7A6A55, waistcoat #6B4A2E, shirt #E8E0CC.
```

### C13 · The resistance fighter

```text
Character: a French resistance fighter of 1943, sly and quick. Dark beret, a turtleneck sweater, a short
leather jacket, dark trousers, worn boots, a striped scarf. Empty hands.
Face: a thin face, narrow clever eyes, a cigarette-thin moustache, a smirk.
Colours: beret and sweater #2A2A30, jacket #5A3E2B, scarf red and grey.
```

## Background prompts

Painted plates the characters stand in. One image each, portrait 2:3 (1024x1536); I extend them to 9:16 and
split them into depth layers for camera moves. Paste this block before each background prompt:

```text
Style: a painted background for a cel-shaded cartoon, matching the attached image's style: thick black ink
outlines on the main shapes, flat colours with one shade tone and light diagonal hatching in the shadows,
muted dusty colours, a warm orange light from one side and cool blue-grey shadows.
Composition: vertical, eye-level camera, clear depth layers (a foreground edge, a middle ground, a far
distance and sky). The lower-middle of the frame is an empty, flat, open patch of ground where characters
will stand. No people, no animals, no text, no letters, no logos, no flags, no symbols anywhere.
```

```text
B01 · The war room, 1941: a dark wood-panelled room, a big empty map table in the middle (its top blank, the
map is added later), a wall with a large blank framed board, tall curtains, a desk lamp throwing warm light,
an empty chair. (Hook, "three blunders", "flip all three".)

B02 · The Russian steppe in summer: endless golden wheat and sunflowers, a dirt road to the horizon, a
burned-out farmhouse far away, a huge blue sky with puffy clouds.

B02w · The same Russian steppe in deep winter: same composition and the same road and farmhouse, now under
heavy snow, a grey sky, a blizzard, frozen dead sunflower stalks.

B03 · Dunkirk beach, 1940: a wide sandy beach, small wooden boats in the shallow water, a long wooden jetty,
black smoke from burning oil tanks on the horizon, a grey-green sea.

B04 · Pearl Harbor, December 1941: a calm tropical harbour with palm trees in the foreground, grey warships at
anchor in the middle distance, tall black smoke columns rising, green hills behind.

B05 · An American small town front porch, 1941: a white wooden house porch with a rocking chair and a radio on
a side table, a picket fence, a quiet street with old cars, a water tower, autumn trees.

B06 · The English Channel: the white cliffs of Dover on one side, grey choppy sea with white-capped waves, a
distant grey battleship silhouette, a stormy sky with a break of light.

B07 · The Azad Hind Fauj camp, 1944, near the India-Burma border (respectful, calm, hopeful): green jungle
hills of the north-east, khaki canvas tents, a bamboo watchtower, morning mist in the valleys, a sunrise
glowing behind the hills. No flag on the flagpole.

B08 · Rome, 117 AD: the Roman Forum at sunset, marble temples with columns, a triumphal arch, crowds of
statues on rooftops, warm golden light.

B09 · The broken empire: a cracked, frozen city square in the east, empty oil barrels tipped over, a cold
grey sky, half the buildings dark and covered in cobwebs and dust, a few lit windows on the other side.
```

## India: the rule for this video (creator, Dec 16)

No disrespect to any Indian freedom fighter or to India, in the drawing, the animation or the edit:

- Netaji and the Azad Hind Fauj are never a gag, never comic, never caricatured, and their acting stays
  dignified (standing, marching, a military salute, looking ahead). No funny sounds on them.
- They never share a frame with the dictator, and nothing in the edit suggests they stood with him. The VO
  frames it as the fight against Britain; the pictures say the same.
- India's map uses the official boundary (India point-of-view edition), every time it appears.
- No Hindu-Muslim angle anywhere (house rule).

## Rules for all drawings

- No Nazi symbols: no swastika, no SS runes, no eagle insignia, no armbands, on any character, prop or
  background. Uniforms stay plain.
- Real people other than the dictator: Churchill is a light caricature (public figure, period-appropriate);
  Netaji is drawn with respect (above).
- Label AI-made pictures "AI illustration" in the video, as on our other videos.
