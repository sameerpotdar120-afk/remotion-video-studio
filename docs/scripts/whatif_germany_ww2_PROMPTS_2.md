# What if Germany won WW2: prompts, part 2 (character sheets, full cast, full-screen scenes)

Part 1 is `whatif_germany_ww2_PROMPTS.md`. This file adds what part 1 was missing, after the creator's notes
(Dec 14):

- **Every character gets a full character sheet**, written out in full here, not a generic table.
- **A much bigger cast**, so every scene the VO describes has its own people in it, like the reference.
- **70 % character animation, 30 % map.** Characters and props get their own full-screen scenes. They never
  sit in a little box on a map.
- **The reference is the key for motion**: its camera moves, transitions and timing (section 3). We copy the
  techniques, not its pictures or jokes.

## 0. Already in the Drive folder (checked Dec 14)

All 29 images are usable: 5120 x 7680, clean outlines, plain backgrounds, no symbols anywhere.

- C01_front: the dictator, front master. Good: the face reads instantly, the uniform is plain, the hands are
  clean. **Attach it to every C01 prompt below.**
- BG01 to BG16: all good. BG10 and BG12 have the blank parchment we'll draw maps onto.
- PR01 to PR12: all good.
- Still to make from part 1: PR13 to PR19, and every character except C01's front.

## 1. How to use this file

1. Open a new GPT chat for each character. Paste the STYLE + RULES block from part 1 (section 4) once.
   Attach the Saddam image (style reference) and, for C01, C01_front.jpg.
2. Generate the **SHEET** first. When you have one you like, **attach that sheet to every other prompt for
   that character**. That's what keeps the face, colours and proportions identical across all the images.
3. Then send the **VIEWS** prompts one line at a time. Each line is one image. Separate full-size views
   give more detail for the 3D build than the sheet alone, so we need both.
4. Then **EXPRESSIONS** and **POSES**. The poses are the acting for that character's shots. I build the
   rig from the sheet and views, and use the poses to key the animation.
5. Largest size the tool allows, then upscale. Your folder is already at 5120 x 7680, which is great: keep
   doing that.
6. File names: `C15_sheet.jpg`, `C15_front.jpg`, `C15_side.jpg`, `C15_back.jpg`, `C15_34.jpg`,
   `C15_head.jpg`, `C15_expr.jpg`, `C15_pose1.jpg` and so on.

Every character, without exception, keeps the shared body template: an oversized head about one third of
the height, a compact torso, big cream-white cartoon hands with four fingers and a thumb, thin stick legs,
small rounded shoes or boots. That's what lets one rig drive the whole cast.

## 2. The 70/30 rule

The reference spends its first 45 seconds entirely on characters in their own sets and only turns to maps
for the big-picture beats. We do the same: 44 shots, of which 9 are map or globe shots (about 21 % of the
running time, under the 30 % ceiling). The other 35 are full-screen character scenes: medium shots, two-shots, close-ups,
reactions, props in hand. Even the map shots have a character in them (the dictator, the Cameraman or the
narrator's hand).

## 3. Motion language taken from the reference (techniques only)

These are the moves to build into every shot. Shot list in section 7 says which one each shot uses.

| Code | Move | How we do it in 3D |
|---|---|---|
| PUSH | Slow push-in through the whole shot, about 4 to 6 % | Camera dolly with an ease-in-out curve; never a static frame |
| PUNCH | A quick punch-in on the punchline word (1.0 to 1.25x in 4 frames, overshoot, settle) | Keyed on the VO word time from `vo110_words.json` |
| HOLD | A 6 to 10 frame freeze or slow-down just before a punchline | Characters hold a pose; only blinks and breath move |
| HAND | The narrator's big hand enters from the frame edge to do something (flip, spin, point, slide) | C30 hand rig, enters with anticipation and leaves fast |
| SPIN | Globe spin as a transition into another place or time, with dates flicking past | PR01 globe, motion blur, dates in code |
| WIPE | A smoke, dust or snow cloud fills the screen and clears onto the next scene | Particle cloud in the style (outlined puffs) |
| DROP | A pull-down roller map drops into frame with a bounce | PR21 roller map, squash on landing |
| FLIP | An object or a character's head flips over to show "the flip" | 180-degree spin with a squash at the end |
| WHIP | Whip pan with motion blur between two scenes in the same time | Fast camera yaw, 6 frames, blur |
| POP | Props and characters pop in with squash and stretch (scale 0 to 1.1 to 1.0) | 8 frames, overshoot |
| SHAKE | Camera shake on impacts (stamps, tanks, explosions) | 6 to 10 frames, decaying |
| PARALLAX | Background split into 2 to 3 depth layers that slide at different speeds | Cards at different depths in the 3D scene |

Every shot keeps something moving: breath, blinks, cloth, smoke, birds, waves (house rule: living motion on
every frame).

## 4. Characters: full sheets

### Shared prompt pieces (they're already inside every prompt below)

- Sheet layout: "a professional animation character turnaround sheet on one wide 3:2 canvas: four full-body
  views of the same character in a row, evenly spaced, same scale, aligned on one ground line: front, three
  quarter (turned 45 degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30
  degrees away from the body, hands open with fingers apart, feet slightly apart, orthographic, flat even
  lighting, no cast shadows, plain flat light warm grey background (#B9ADA3), no text, no labels"
- Body template: "oversized head about one third of total height, compact torso, big cream-white cartoon
  hands with four thick fingers and a thumb, thin stick legs, small rounded shoes or boots, thick dark
  outlines, flat cel colours with one soft shade, muted earthy palette, the exact rendering style of the
  attached reference"

---

### C01 · The Dictator (main character)

Attach C01_front.jpg to every prompt.

**C01_sheet**
```text
A professional animation character turnaround sheet of the EXACT character in the attached image (same face,
hair, moustache, frown, uniform, colours, proportions and outline): four full-body views in a row on one wide
3:2 canvas, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45 degrees to
the left), exact side profile facing left, and back. Relaxed A-pose, arms 30 degrees away from the body, hands
open with fingers apart, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat
light warm grey background (#B9ADA3), no text, no labels.
Show clearly from every side: the side-parted dark brown hair with the long fringe sweeping across the
forehead, the short back and sides, the small square black moustache, the field grey-green double-breasted
tunic with four flap pockets and plain grey buttons, the thin brown cross strap over the right shoulder, the
brown belt with a plain square buckle, the dark grey trousers, the tall black boots. No badges, no armband, no
emblem, no symbols anywhere. Ultra-detailed 8K.
```

**C01 VIEWS** (one line per image, attach C01_sheet and C01_front)
```text
1. C01_side: Same character as the attached images. Full-body exact side profile facing left, relaxed A-pose with the near arm slightly forward so the hand shows, orthographic, flat even lighting, no shadow, plain flat light warm grey background, whole body in frame. Show the hair fringe, the nose and moustache in profile, the back of the collar, the boot heels. 8K.
2. C01_back: Same character as the attached images. Full-body back view, relaxed A-pose, orthographic, flat even lighting, no shadow, plain flat light warm grey background. Show the back of the hair, the tunic's back seam and belt, the cross strap at the back, the boot heels. 8K.
3. C01_34: Same character as the attached images. Full-body three-quarter view turned 45 degrees to the left, relaxed A-pose, orthographic, flat even lighting, no shadow, plain flat light warm grey background. 8K.
4. C01_head: Same character as the attached images. Head turnaround: four head-and-neck close-ups in a row, same size: front, three-quarter, side profile facing left, back. Neutral angry frown, mouth closed. Every hair strand, wrinkle, the moustache and ears in full detail. Plain flat light warm grey background, flat even lighting. 8K.
5. C01_mouth: Same character as the attached images. Mouth chart for lip sync: eight front head close-ups in a 4 by 2 grid, same size, each saying a different sound: closed M B P, A wide open, E wide stretched, O round, U small round, F V lip under teeth, L tongue up, rest slightly open. The moustache moves with the upper lip. Plain flat background. 8K.
6. C01_hands: Same character as the attached images. His two cream-white cartoon hands only, large, in a 4 by 2 grid with space between: open palm, back of hand, fist, pointing finger, thumbs up, steepled fingertips, gripping a rod, fingers spread in shock. Plain flat background. 8K.
```

**C01 EXPRESSIONS**
```text
C01_expr: Same character as the attached images. Eight head-and-shoulders close-ups in a 4 by 2 grid, same size, front view, clearly separated: 1 furious shouting with mouth wide open and spit flying, 2 smug evil grin with half-closed eyes, 3 shocked with eyes bulging and mouth in an O, 4 worried and sweating with drops flying, 5 crying with streams of tears, 6 scheming with a raised eyebrow and a sly smile, 7 dumbfounded blank stare with one eye twitching, 8 eyes shut in deep disappointment. Plain flat light warm grey background. 8K.
```

**C01 POSES** (one image each, full body, plain light warm grey background, same character as attached)
```text
C01_pose1: sitting behind a desk (show only a plain desk edge), elbows on the desk, fingers steepled under his nose, eyes narrowed, scheming.
C01_pose2: bringing a huge rubber stamp down with both hands from above his head, gritted teeth, proud and furious.
C01_pose3: standing triumphant, one fist on his hip, the other hand raised high gripping an invisible flagpole, chin up, chest out.
C01_pose4: hugging an enormous overstuffed bundle against his chest, knees buckling, sweating, eyes popping.
C01_pose5: slumped in a chair, head in his hands, defeated.
C01_pose6: pointing furiously off to the right, shouting, one foot stamping.
C01_pose7: slapping a paper onto something in front of him with one hand, leaning forward, smug.
C01_pose8: tiptoeing sneakily, hunched, hands up like claws, looking over his shoulder.
C01_pose9: jumping for joy, both fists in the air, feet off the ground, mouth wide open laughing.
C01_pose10: shivering in the snow, hugging himself, teeth chattering, frost on his hair.
C01_pose11: tiny and alone, sitting on the ground hugging his knees, sulking.
C01_pose12: two copies of him standing back to back with arms crossed, glaring over their shoulders at each other (for the East and West Reich twins).
```

---

### C02 · Fritz, the German soldier

Palette: tunic field grey #707565, helmet #5F6458, boots #23201E, skin #F0D7BC, bread bag khaki #A38F68.

**C02_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: Fritz, a cartoon WW2 German infantry soldier, young, round-faced, a bit dim and eager, big ears,
freckles, wide innocent eyes, a gap-toothed grin. A plain field grey wool tunic with four pockets and plain
grey buttons, a plain grey steel helmet with NO decals or emblems, a black leather belt with ammunition
pouches, a khaki bread bag on the hip, a canteen, dark grey trousers tucked into short black jackboots, a
simple bolt-action rifle slung on the back. NO insignia, NO eagle, NO runes, NO symbols.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, small boots, thick dark outlines, flat cel colours with one soft shade,
muted earthy palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C02 VIEWS** (attach C02_sheet)
```text
1. C02_front: Same character as the attached sheet. Full-body front view, relaxed A-pose, orthographic, flat even lighting, no shadow, plain flat light warm grey background, whole body in frame. 8K.
2. C02_side: Same character as the attached sheet. Full-body exact side profile facing left, relaxed A-pose, near arm slightly forward, orthographic, flat even lighting, plain flat background. Show the helmet's profile, the rifle on his back, the bread bag. 8K.
3. C02_back: Same character as the attached sheet. Full-body back view, relaxed A-pose, orthographic, flat even lighting, plain flat background. Show the rifle sling, belt, pouches and canteen. 8K.
4. C02_34: Same character as the attached sheet. Full-body three-quarter view turned 45 degrees to the left, relaxed A-pose, orthographic, flat even lighting, plain flat background. 8K.
5. C02_head: Same character as the attached sheet. Head turnaround, four head close-ups in a row (front, three-quarter, side, back), helmet on, neutral. Plain flat background. 8K.
6. C02_nohelmet: Same character as the attached sheet. Head close-up front and side, helmet OFF: short messy blond hair, big ears. Plain flat background. 8K.
```

**C02 COSTUMES AND EXPRESSIONS**
```text
C02_summer: Same character as the attached sheet, summer version, full body front: tunic off, a pale grey shirt with rolled-up sleeves, helmet pushed back, round black sunglasses, a sunburnt nose, holding an ice-cream cone, grinning. Plain flat background. 8K.
C02_winter: Same character as the attached sheet, December version, full body front: the same thin summer tunic covered in frost, icicles hanging from the helmet rim and his nose, snow piled on his helmet and shoulders, blue-tinged skin, teeth chattering, hugging himself. Plain flat background. 8K.
C02_expr: Same character as the attached sheet. Eight head close-ups in a 4 by 2 grid, helmet on: happy grin, confused, terrified, crying, saluting proudly, freezing with chattering teeth, sleepy, surprised. Plain flat background. 8K.
```

**C02 POSES**
```text
C02_pose1: marching proudly, knee high, rifle on the shoulder, chin up.
C02_pose2: lying back on a deck chair in the sun, sunglasses on, licking an ice cream.
C02_pose3: looking at his wristwatch, tapping his foot, bored.
C02_pose4: frozen solid inside a block of ice, only his eyes moving.
C02_pose5: running away in panic, helmet flying off.
C02_pose6: a group of five copies of him marching in a line (for crowd shots), same character, slightly different poses.
```

---

### C03 · Tommy, the British soldier

**C03_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: Tommy, a cartoon WW2 British Army soldier, cheerful and plucky, a ginger walrus moustache, rosy
cheeks, freckles, a big toothy grin. A khaki-brown wool battledress blouse with two chest pockets and plain
buttons, pale khaki webbing straps with pouches, a shallow wide-brimmed "Brodie" steel helmet with a chin
strap, khaki trousers with gaiters, brown ankle boots, a simple rifle slung on the back. No badges.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, small boots, thick dark outlines, flat cel colours with one soft shade,
muted earthy palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C03 VIEWS** (attach C03_sheet)
```text
1. C03_front: Same character as the attached sheet. Full-body front view, relaxed A-pose, orthographic, flat even lighting, no shadow, plain flat light warm grey background. 8K.
2. C03_side: Same character as the attached sheet. Full-body exact side profile facing left, relaxed A-pose, orthographic, flat even lighting, plain flat background. Show the helmet brim, moustache and webbing in profile. 8K.
3. C03_back: Same character as the attached sheet. Full-body back view, relaxed A-pose, orthographic, flat even lighting, plain flat background. 8K.
4. C03_34: Same character as the attached sheet. Full-body three-quarter view turned 45 degrees left, relaxed A-pose, orthographic, flat even lighting, plain flat background. 8K.
5. C03_head: Same character as the attached sheet. Head turnaround, four head close-ups in a row (front, three-quarter, side, back), helmet on. Plain flat background. 8K.
```

**C03 EXPRESSIONS AND POSES**
```text
C03_expr: Same character as the attached sheet. Eight head close-ups in a 4 by 2 grid: cheery grin, cheeky wink, panicked, relieved sigh, determined, sulky, shouting "oi", sipping tea calmly. Plain flat background. 8K.
C03_pose1: waving goodbye cheerfully with his helmet in his hand, standing in a little boat (show only him).
C03_pose2: sitting inside a cage, gripping the bars, peeking out, sulking.
C03_pose3: running towards the sea, arms pumping, helmet bouncing.
C03_pose4: holding a teacup with his little finger out, completely calm.
C03_pose5: a crowd of five copies of him queuing patiently in a line (for the beach), slightly different poses.
```

---

### C04 · The Royal Navy Captain

**C04_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon WW2 Royal Navy captain, stout and proud, a big bushy white beard and moustache, ruddy
cheeks, bushy white eyebrows, stern eyes. A navy-blue double-breasted naval coat with two rows of gold buttons,
plain gold rings on the cuffs, a white peaked cap with a black band and a plain gold badge shape (no readable
emblem), a white shirt and black tie, navy trousers, black shoes, binoculars on a strap round his neck.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, small shoes, thick dark outlines, flat cel colours with one soft shade,
muted earthy palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C04 VIEWS, EXPRESSIONS, POSES** (attach C04_sheet)
```text
1. C04_front: Same character as the attached sheet. Full-body front, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K.
2. C04_side: Same character as the attached sheet. Full-body side profile facing left, relaxed A-pose, orthographic, plain flat background. 8K.
3. C04_back: Same character as the attached sheet. Full-body back view, relaxed A-pose, orthographic, plain flat background. 8K.
4. C04_34: Same character as the attached sheet. Full-body three-quarter view, relaxed A-pose, orthographic, plain flat background. 8K.
5. C04_head: Same character as the attached sheet. Head turnaround, four views in a row, cap on. Plain flat background. 8K.
6. C04_expr: Same character as the attached sheet. Eight head close-ups in a 4 by 2 grid: proud, stern, sweating nervously, shouting orders, shocked, exhausted, grim determination, gulping. Plain flat background. 8K.
C04_pose1: looking through his binoculars, chest out, proud.
C04_pose2: pushing hard against something invisible with both hands and his shoulder, feet slipping, sweating.
C04_pose3: saluting stiffly.
C04_pose4: wiping his forehead with a handkerchief, worried.
```

---

### C05 · Uncle Sam

**C05_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon Uncle Sam, the traditional American personification: tall and thin, a long white
goatee, white hair, bushy white eyebrows, a long nose, a wry knowing look. A tall white top hat with a blue band
dotted with small white stars and red and white vertical stripes on the crown, a navy-blue swallow-tail coat
with brass buttons, a white shirt with a high collar, a red bow tie, a white waistcoat, red-and-white
vertically striped trousers, black shoes.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, small shoes, thick dark outlines, flat cel colours with one soft shade,
muted earthy palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C05 VIEWS, EXPRESSIONS, POSES** (attach C05_sheet)
```text
1. C05_front: Same character as the attached sheet. Full-body front, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K.
2. C05_side: Same character as the attached sheet. Full-body side profile facing left, relaxed A-pose, orthographic, plain flat background. Show the tailcoat tails and the hat in profile. 8K.
3. C05_back: Same character as the attached sheet. Full-body back view, relaxed A-pose, orthographic, plain flat background. 8K.
4. C05_34: Same character as the attached sheet. Full-body three-quarter view, relaxed A-pose, orthographic, plain flat background. 8K.
5. C05_head: Same character as the attached sheet. Head turnaround, four views in a row, hat on. Plain flat background. 8K.
6. C05_expr: Same character as the attached sheet. Eight head close-ups in a 4 by 2 grid: relaxed smile, firm "no" with eyes closed, raised eyebrow, angry, shocked, smug, yawning, determined frown. Plain flat background. 8K.
C05_pose1: lounging back in an armchair (show a simple chair) with his feet up on a footstool, reading a newspaper, totally relaxed.
C05_pose2: arms crossed, shaking his head firmly, eyes closed.
C05_pose3: rolling up his sleeves with a determined frown.
C05_pose4: sipping lemonade through a straw, eyes half closed.
C05_pose5: closing a door in someone's face, one hand on the doorknob, polite fake smile.
```

---

### C06 · Ivan, the Soviet soldier

**C06_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: Ivan, a cartoon WW2 Soviet Red Army soldier, broad-shouldered and tough, a thick dark brown
moustache, a square jaw, heavy brows, a stubborn frown. An olive-khaki pullover tunic (gymnastyorka) with a
standing collar and two chest pockets, a brown belt with a plain buckle, a matching olive side cap (pilotka)
with a small plain red star, olive breeches, tall black boots, a rolled grey greatcoat worn across the body
like a sash, a simple rifle on the back.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, small boots, thick dark outlines, flat cel colours with one soft shade,
muted earthy palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C06 VIEWS, EXPRESSIONS, POSES** (attach C06_sheet)
```text
1. C06_front: Same character as the attached sheet. Full-body front, relaxed A-pose, orthographic, plain flat light warm grey background. 8K.
2. C06_side: Same character as the attached sheet. Full-body side profile facing left, orthographic, plain flat background. 8K.
3. C06_back: Same character as the attached sheet. Full-body back view, orthographic, plain flat background. 8K.
4. C06_34: Same character as the attached sheet. Full-body three-quarter view, orthographic, plain flat background. 8K.
5. C06_head: Same character as the attached sheet. Head turnaround, four views in a row, cap on. Plain flat background. 8K.
6. C06_expr: Same character as the attached sheet. Eight head close-ups in a 4 by 2 grid: stubborn, surprised, scared, angry shout, grinning, sad, sweating, confused. Plain flat background. 8K.
C06_pose1: startled, both hands up in surrender, a small plain white cloth in one hand.
C06_pose2: trudging through snow in his greatcoat, completely comfortable, smirking at the cold.
C06_pose3: running forward with his rifle, mouth open in a battle cry.
```

---

### C07 · The Irish Farmer

**C07_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon 1940s Irish farmer, an elderly, calm, unbothered man, bushy reddish-grey sideburns,
twinkling eyes, a relaxed half smile. A grey tweed flat cap, a brown tweed jacket with elbow patches over a
knitted cream jumper, a collarless shirt, baggy brown trousers held up with string, tall dark-green rubber
wellington boots.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C07 VIEWS, EXPRESSIONS, POSES** (attach C07_sheet)
```text
1. C07_front / 2. C07_side / 3. C07_back / 4. C07_34: Same character as the attached sheet. Full-body [front / side profile facing left / back / three-quarter] view, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Send as four separate prompts.)
5. C07_head: Same character as the attached sheet. Head turnaround, four views in a row, cap on. Plain flat background. 8K.
6. C07_expr: Same character as the attached sheet. Eight head close-ups in a 4 by 2 grid: content, eyes closed sipping, amused, shrugging "not my business", surprised, sleepy, laughing, annoyed. Plain flat background. 8K.
C07_pose1: sitting on a dry-stone wall (show a simple wall), holding a teacup and saucer, sipping calmly, eyes closed.
C07_pose2: shrugging with both palms up, "not my business".
C07_pose3: shooing away something with his cap.
```

---

### C08 · Netaji Subhas Chandra Bose (real person: respectful, never a gag)

**C08_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a respectful, dignified cartoon portrait of Netaji Subhas Chandra Bose, the Indian independence
leader, noble and heroic, not comic: a round face, a receding hairline, calm determined eyes behind round
wire-rimmed glasses, a firm closed mouth, medium-brown Indian skin tone. The khaki military uniform of the
Indian National Army (Azad Hind Fauj): a khaki tunic with an open collar and four pockets, plain buttons, a
brown leather Sam Browne belt with a cross strap, khaki breeches, tall brown riding boots, and a khaki peaked
cap with a plain badge shape (no readable emblem).
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C08 VIEWS, EXPRESSIONS, POSES** (attach C08_sheet)
```text
1. C08_front / 2. C08_side / 3. C08_back / 4. C08_34: Same character as the attached sheet. Full-body [front / side profile facing left / back / three-quarter] view, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Four separate prompts.)
5. C08_head: Same character as the attached sheet. Head turnaround, four views in a row, cap on, calm and dignified. Plain flat background. 8K.
6. C08_head_nocap: Same character as the attached sheet. Head close-ups front and side without the cap, showing the receding hairline. Plain flat background. 8K.
7. C08_expr: Same character as the attached sheet. Six head close-ups in a 3 by 2 grid, dignified, no comic faces: calm, determined, speaking passionately, a slight proud smile, thoughtful, stern. Plain flat background. 8K.
C08_pose1: a crisp military salute, chin up, proud.
C08_pose2: addressing a crowd from a stage, one arm raised forward with an open hand, mouth open mid-speech, inspiring.
C08_pose3: standing with his hands behind his back, looking into the distance.
C08_pose4: walking forward with purpose, one hand forming a fist at his side.
```

---

### C09 · Azad Hind Fauj soldiers (C09a and C09b)

**C09a_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon WW2 soldier of the Indian National Army (Azad Hind Fauj), a young Sikh man with a neat
black beard and a khaki turban, proud and brave, medium-brown skin. A khaki tunic with plain buttons, khaki
shorts, puttees, brown ankle boots, a brown belt with pouches, a rifle on the back. Respectful, heroic, not
comic.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C09b_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon WW2 soldier of the Rani of Jhansi Regiment of the Indian National Army, a young
Indian woman with her hair in a bun under a khaki side cap, determined, medium-brown skin. A khaki shirt with
plain buttons, khaki breeches, puttees, brown boots, a brown belt with pouches, a rifle on the back.
Respectful, heroic, not comic.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C09 VIEWS AND POSES** (attach the matching sheet)
```text
1. C09a_front, C09a_side, C09a_back, C09a_34 and the same four for C09b: Same character as the attached sheet. Full-body [front / side profile facing left / back / three-quarter] view, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Eight separate prompts.)
2. C09a_head, C09b_head: Same character as the attached sheet. Head turnaround, four views in a row. Plain flat background. 8K.
C09_pose1 (each): saluting proudly, standing to attention.
C09_pose2 (each): marching forward in step, rifle on the shoulder.
C09_pose3 (each): cheering with one fist raised.
```

---

### C10 · John Bull

**C10_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon John Bull, the traditional British personification: a stout, portly, red-faced
middle-aged gentleman with bushy brown mutton-chop sideburns, a proud stiff upper lip, a double chin. A short
black top hat, a navy-blue tailcoat with brass buttons, a plain red waistcoat stretched over his belly, a white
cravat, buff-coloured breeches, tall black riding boots with tan tops.
Oversized head about one third of total height, compact round torso, big cream-white cartoon hands with four
thick fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted
earthy palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C10 VIEWS, EXPRESSIONS, POSES** (attach C10_sheet)
```text
1. C10_front / C10_side / C10_back / C10_34: Same character as the attached sheet. Full-body [front / side profile facing left / back / three-quarter] view, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Four separate prompts.)
2. C10_head: Same character as the attached sheet. Head turnaround, four views in a row, hat on. Plain flat background. 8K.
3. C10_expr: Same character as the attached sheet. Eight head close-ups in a 4 by 2 grid: proud, pompous, outraged, shocked, crying, sulking, grumpy, terrified. Plain flat background. 8K.
C10_pose1: toppling backwards like a falling domino, arms flailing, hat flying off, mouth open in shock.
C10_pose2: standing proudly with his thumbs in his waistcoat pockets, belly out.
C10_pose3: sitting on the ground, dazed, hat crumpled.
```

---

### C11 · The Roman Emperor

**C11_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon Roman emperor (generic, not a specific person): middle-aged, short grey hair in a
fringe, a golden-green laurel wreath, a proud self-satisfied expression with raised eyebrows, a strong nose. A
bronze muscled breastplate over a short red tunic, a cream toga with a purple border draped over one shoulder,
a leather strap skirt (pteruges), brown sandals laced up the shins.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C11 VIEWS, EXPRESSIONS, POSES** (attach C11_sheet)
```text
1. C11_front / C11_side / C11_back / C11_34: Same character as the attached sheet. Full-body [front / side profile facing left / back / three-quarter] view, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Four separate prompts.)
2. C11_head: Same character as the attached sheet. Head turnaround, four views in a row, wreath on. Plain flat background. 8K.
3. C11_expr: Same character as the attached sheet. Eight head close-ups in a 4 by 2 grid: smug, proud, confused, overwhelmed, shouting, panicking, crying, defeated. Plain flat background. 8K.
C11_pose1: planting a tall standard into the ground with both hands, proud.
C11_pose2: hands over his ears, eyes squeezed shut, overwhelmed by noise.
C11_pose3: pulling his hair out in frustration.
C11_pose4: being pulled in two directions by both arms, stretched like rubber.
```

---

### C12 · Peoples of the Roman Empire (four characters, one sheet each)

Use this sheet prompt four times, changing only [PERSON]:
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: [PERSON].
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```
- C12a_sheet: a cartoon ancient Egyptian man under Roman rule: a shaved head, kohl-lined eyes, a white linen
  kilt, a broad blue-and-gold bead collar, sandals, a sceptical look
- C12b_sheet: a cartoon ancient Gaul: long blond braided moustache and hair, a red-and-green checked woollen
  cloak, trousers, a twisted gold torc round his neck, a big grin
- C12c_sheet: a cartoon ancient Greek philosopher: a long grey beard, a bald head, a blue himation draped over
  one shoulder, holding a scroll, a lofty look
- C12d_sheet: a cartoon ancient Briton woman: red hair in two braids, a green woollen dress with a round
  brooch, a checked shawl, a fierce look

Then for each: `C12x_front` (full-body front, plain background) and `C12x_pose1`: arguing loudly, pointing
and shouting, with an empty speech bubble above the head (we write in the bubble later).

---

### C13 · The Resistance (three characters)

```text
C13a_sheet: [sheet layout as above] The character: a cartoon WW2 French resistance fighter, a young woman with short dark hair under a black beret, a sharp determined look, a small scar on one cheek. A dark grey turtleneck, a worn brown leather jacket, a red scarf, dark trousers, lace-up boots, a small satchel, a plain white cloth armband with nothing on it. [body template] Ultra-detailed 8K.
C13b_sheet: [sheet layout as above] The character: a cartoon WW2 Polish partisan, a tall lanky young man with a stubbly chin and a crooked grin, a grey cloth cap, a patched brown wool coat with a rope belt, a knitted scarf, trousers tucked into worn boots, a satchel of papers. [body template] Ultra-detailed 8K.
C13c_sheet: [sheet layout as above] The character: a cartoon WW2 Norwegian resistance skier, a stocky bearded man in a white snow parka with the hood down, a knitted Nordic-pattern hat, wooden skis on his back, round goggles on his forehead, a big determined grin. [body template] Ultra-detailed 8K.
```
Replace [sheet layout as above] with the first paragraph of any sheet prompt, and [body template] with the
last paragraph. Then for each: front, side, back, 3/4 (as for every character) and these poses:
```text
C13_pose1 (each): sneaking along a wall on tiptoe, looking over the shoulder.
C13_pose2 (each): cutting a telephone wire with big pliers, smirking.
C13_pose3: all three standing together, arms crossed, defiant, looking at the camera.
```

---

### C14 · The Cameraman (running gag)

**C14_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a tiny cartoon 1940s newsreel cameraman, short and wiry, his flat cap turned backwards, a
pencil behind one ear, big eager eyes, a chewing-gum grin. A white shirt with rolled sleeves, red braces, an
unbuttoned brown waistcoat, baggy grey trousers, scuffed brown shoes.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C14 VIEWS, EXPRESSIONS, POSES** (attach C14_sheet)
```text
1. C14_front / C14_side / C14_back / C14_34: Same character as the attached sheet. Full-body [front / side profile facing left / back / three-quarter] view, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Four separate prompts.)
2. C14_head: Same character as the attached sheet. Head turnaround, four views in a row, cap on backwards. Plain flat background. 8K.
3. C14_expr: Same character as the attached sheet. Eight head close-ups in a 4 by 2 grid: eager, "yes boss!", straining, dizzy, panicking, proud, sweating, winking. Plain flat background. 8K.
C14_pose1: pushing a camera dolly with all his weight, leaning forward, legs straining.
C14_pose2: pulling the camera backwards, heels dug in, leaning back.
C14_pose3: spinning a big globe with one big swipe of his hand, grinning.
C14_pose4: saluting the viewer, "yes boss!".
C14_pose5: running into frame at full speed, motion lines, cap nearly flying off.
C14_pose6: dizzy, spinning, stars around his head.
```

---

### C15 · Winston Churchill (new)

**C15_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon caricature of Winston Churchill, the British wartime prime minister: a round bald
head with a few wisps of light hair, heavy bulldog jowls, a pouting lower lip, a fierce stubborn scowl, a
fat unlit cigar clenched in his teeth, pink round cheeks. A black homburg hat, a dark grey three-piece suit
stretched over a round belly, a polka-dot navy bow tie, a gold watch chain across the waistcoat, a walking
stick, black shoes.
Oversized head about one third of total height, compact round torso, big cream-white cartoon hands with four
thick fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted
earthy palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C15 VIEWS, EXPRESSIONS, POSES** (attach C15_sheet)
```text
1. C15_front / C15_side / C15_back / C15_34: Same character as the attached sheet. Full-body [front / side profile facing left / back / three-quarter] view, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Four separate prompts.)
2. C15_head: Same character as the attached sheet. Head turnaround, four views in a row, hat on, cigar in mouth. Plain flat background. 8K.
3. C15_head_nohat: Same character as the attached sheet. Head front and side without the hat. Plain flat background. 8K.
4. C15_expr: Same character as the attached sheet. Eight head close-ups in a 4 by 2 grid: stubborn scowl, defiant growl with the cigar jutting up, shocked with the cigar falling out, smug, furious, worried, grim, "never!" shouting. Plain flat background. 8K.
C15_pose1: the V-for-victory sign with two fingers raised, chin up, defiant.
C15_pose2: arms crossed, shaking his head, cigar clenched, "never".
C15_pose3: slamming his fist on a table (show only him), furious.
C15_pose4: staring through a telescope across the sea, worried.
C15_pose5: sitting in an armchair, sulking, cigar drooping.
```

---

### C16 · Joseph Stalin (new)

**C16_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon caricature of Joseph Stalin, the Soviet leader: thick dark swept-back hair going grey
at the sides, a huge bushy dark moustache, heavy-lidded narrow suspicious eyes, a pockmarked face, a calm
menacing half smile, a pipe in one hand. A plain khaki-olive tunic with a high closed collar, four flap pockets
and plain buttons, matching baggy trousers tucked into tall black boots. No medals, no emblems.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C16 VIEWS, EXPRESSIONS, POSES** (attach C16_sheet)
```text
1. C16_front / C16_side / C16_back / C16_34: Same character as the attached sheet. Full-body [front / side profile facing left / back / three-quarter] view, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Four separate prompts.)
2. C16_head: Same character as the attached sheet. Head turnaround, four views in a row. Plain flat background. 8K.
3. C16_expr: Same character as the attached sheet. Eight head close-ups in a 4 by 2 grid: calm suspicious, menacing smile, surprised with the pipe dropping, furious, laughing, scheming, annoyed, shocked. Plain flat background. 8K.
C16_pose1: puffing his pipe calmly, one hand behind his back, smug.
C16_pose2: jumping back in surprise, the pipe flying out of his mouth.
C16_pose3: raising a white napkin in surrender, annoyed.
C16_pose4: signing a paper at a desk (show only him and a plain desk edge), eyes narrowed.
```

---

### C17 · Franklin D. Roosevelt (new)

**C17_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four views of the same character in
a row, evenly spaced, same scale: front, three-quarter (turned 45 degrees to the left), exact side profile
facing left, back. He is SEATED upright in a plain wooden office chair in every view, hands resting open on his
knees, orthographic, flat even lighting, no cast shadows, plain flat light warm grey background (#B9ADA3), no
text, no labels.
The character: a respectful cartoon caricature of Franklin D. Roosevelt, the US president in 1941: a long face
with a strong jutting chin, a wide confident grin, swept-back grey hair, small round pince-nez glasses. A grey
three-piece suit, a white shirt, a dark striped tie, a navy cape draped over his shoulders, black shoes.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C17 VIEWS, EXPRESSIONS, POSES** (attach C17_sheet)
```text
1. C17_front / C17_side / C17_34: Same character as the attached sheet. Seated, full body [front / side profile facing left / three-quarter], orthographic, flat even lighting, plain flat light warm grey background. 8K. (Three separate prompts.)
2. C17_head: Same character as the attached sheet. Head turnaround, four views in a row. Plain flat background. 8K.
3. C17_expr: Same character as the attached sheet. Six head close-ups in a 3 by 2 grid: wide confident grin, firm "no", thoughtful, surprised, determined, amused. Plain flat background. 8K.
C17_pose1: seated at a desk (plain desk edge), holding up one hand in a polite "no, thank you".
C17_pose2: seated, speaking into an old-fashioned radio microphone, smiling.
C17_pose3: seated, reading a telegram, eyebrows shooting up.
```

---

### C18 · The Generals (three characters: the dictator's staff)

```text
C18a_sheet: [sheet layout] The character: a cartoon WW2 German general, old and tall, a white handlebar moustache, a monocle in one eye, a long horse face, a weary look. A plain field grey long uniform coat with plain buttons and plain red collar patches with NO emblems, grey breeches, tall black boots, a peaked cap with NO badge. No medals, no symbols. [body template] Ultra-detailed 8K.
C18b_sheet: [sheet layout] The character: a cartoon WW2 German general, short and round, bald with a fringe of grey hair, round spectacles, chubby cheeks, a nervous sweaty look. A plain field grey uniform tunic stretched over his belly, plain buttons, NO emblems, grey breeches, short black boots. No medals, no symbols. [body template] Ultra-detailed 8K.
C18c_sheet: [sheet layout] The character: a cartoon young German staff officer (adjutant), thin and anxious, slicked-back blond hair, big worried eyes, holding a clipboard. A plain field grey tunic with plain buttons, NO emblems, grey trousers, black boots. No medals, no symbols. [body template] Ultra-detailed 8K.
```
Then front, side, back, 3/4 for each, and:
```text
C18_expr (each): eight head close-ups in a 4 by 2 grid: neutral, facepalm (hand over the face), sweating, shocked, rolling eyes, whispering, crying, saluting nervously. Plain flat background. 8K.
C18_pose1 (each): a full facepalm, head bowed into one hand.
C18_pose2 (each): standing to attention, saluting nervously.
C18_pose3: all three standing in a row behind an empty space (where the dictator will be), watching, worried.
C18_pose4 (C18c): handing over a clipboard with a trembling hand.
```

---

### C19 · The Japanese naval aviator (new, for Pearl Harbor)

**C19_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon WW2 Japanese naval aviator, a young serious man, drawn with dignity and with NO
stereotyped or exaggerated ethnic features. A brown leather flying helmet with ear flaps, round flight goggles
pushed up on the helmet, a white silk scarf, an olive-brown one-piece flight suit with zipped pockets, a life
vest, brown leather gloves tucked into the belt, flying boots. No flags, no emblems, no symbols.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C19 VIEWS AND POSES** (attach C19_sheet)
```text
1. C19_front / C19_side / C19_34: Same character as the attached sheet. Full-body [front / side profile facing left / three-quarter], relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Three separate prompts.)
2. C19_head: Same character as the attached sheet. Head turnaround, four views in a row, goggles up. Plain flat background. 8K.
C19_pose1: pulling his goggles down over his eyes, determined.
C19_pose2: running towards something off screen, one arm pointing forward.
C19_pose3: looking back over his shoulder in surprise.
```

---

### C20 · The American family, 1941 (new, for "America didn't want to join the war")

```text
C20a_sheet: [sheet layout] The character: a cartoon 1941 American dad, a friendly round face, slicked brown hair, a cardigan over a white shirt and tie, high-waisted brown trousers, slippers, a pipe-free easy smile. [body template] Ultra-detailed 8K.
C20b_sheet: [sheet layout] The character: a cartoon 1941 American mom, curled auburn hair, a cheerful face, a polka-dot shirtwaist dress with an apron, low heels. [body template] Ultra-detailed 8K.
C20c_sheet: [sheet layout] The character: a cartoon 1941 American boy of about ten, freckles, a cowlick, a striped shirt, shorts with braces, a baseball cap, sneakers. [body template, but child proportions: even bigger head, shorter body] Ultra-detailed 8K.
```
Then front, side, back, 3/4 for each, and:
```text
C20_pose1 (each): shaking the head firmly with arms crossed.
C20_pose2: all three standing on a front porch, the family holding up blank protest placards (empty boards), smiling stubbornly.
C20_pose3 (C20a): reading a newspaper in an armchair, unbothered.
C20_pose4 (C20c): sticking out his tongue at the camera.
```

---

### C21 · Mahatma Gandhi (real person: respectful, never a gag)

**C21_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a respectful, gentle cartoon portrait of Mahatma Gandhi, the Indian independence leader, kind
and dignified, not comic: a bald head, round wire-rimmed glasses, a warm gentle smile, a thin white moustache,
large ears, medium-brown skin. A plain white homespun khadi dhoti and a white khadi shawl over one shoulder,
simple leather sandals, a long wooden walking staff, a pocket watch on a string at the waist.
Oversized head about one third of total height, slim torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C21 VIEWS AND POSES** (attach C21_sheet)
```text
1. C21_front / C21_side / C21_back / C21_34: Same character as the attached sheet. Full-body [front / side profile facing left / back / three-quarter] view, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Four separate prompts.)
2. C21_head: Same character as the attached sheet. Head turnaround, four views in a row, calm and kind. Plain flat background. 8K.
C21_pose1: walking forward with his staff, calm and determined (the Salt March stride).
C21_pose2: sitting cross-legged at a spinning wheel (charkha), spinning thread, serene.
C21_pose3: hands folded in a namaste, gentle smile.
```

---

### C22 · The Indian people, 1940s (new: four characters, respectful)

Use the sheet prompt four times. Everyday people, no religious symbols on anyone (keeps the topic off any
communal angle):
```text
C22a_sheet: [sheet layout] The character: a cartoon 1940s Indian college student, a young man with neat side-parted hair, a white kurta with rolled sleeves, a white Gandhi cap, round glasses, a cloth bag of books, an eager hopeful face, medium-brown skin. [body template] Ultra-detailed 8K.
C22b_sheet: [sheet layout] The character: a cartoon 1940s Indian woman freedom marcher, hair in a long braid, a plain cotton sari in saffron-orange with a green border, a white cloth bag, a brave determined face, medium-brown skin. [body template] Ultra-detailed 8K.
C22c_sheet: [sheet layout] The character: a cartoon 1940s Indian farmer, an older man with a grey moustache, a white pagdi turban, a white kurta and dhoti, a shawl, a wooden plough handle over his shoulder, a proud weathered face, dark-brown skin. [body template] Ultra-detailed 8K.
C22d_sheet: [sheet layout] The character: a cartoon 1940s Indian newspaper boy, about twelve, a big grin, a flat cap, a patched shirt and shorts, a bundle of newspapers under one arm, bare feet, medium-brown skin. [body template, child proportions] Ultra-detailed 8K.
```
Then front, side, back, 3/4 for each, and:
```text
C22_pose1 (each): marching forward together, one fist raised, cheering.
C22_pose2: all four looking up at the sky, worried and surprised.
C22_pose3 (C22d): holding up a newspaper (blank front page) and shouting the headline.
```

---

### C23 · The British Raj officer (new)

**C23_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon 1940s British colonial officer in India, pompous and sunburnt, a ginger handlebar
moustache, a monocle, a long nose in the air, a white pith helmet, a white tropical uniform jacket with plain
brass buttons, white shorts, long white socks, brown boots, a swagger stick under one arm.
Oversized head about one third of total height, compact torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C23 VIEWS AND POSES** (attach C23_sheet)
```text
1. C23_front / C23_side / C23_back / C23_34: Same character as the attached sheet. Full-body [front / side profile facing left / back / three-quarter] view, relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Four separate prompts.)
C23_pose1: nose in the air, sipping tea, pompous.
C23_pose2: the monocle popping out of his eye in shock.
C23_pose3: hurriedly packing a suitcase, sweating.
```

---

### C24 · Roman legionaries (new, two characters)

```text
C24a_sheet: [sheet layout] The character: a cartoon Roman legionary, a young keen soldier with a big chin, a bronze helmet with a red crest, segmented iron armour (lorica segmentata), a red tunic, a big curved red rectangular shield (plain, no emblem), a short sword at the hip, sandals. [body template] Ultra-detailed 8K.
C24b_sheet: [sheet layout] The character: a cartoon Roman legionary, an old tired veteran with a grey stubbly beard and a bandaged nose, a dented bronze helmet, chain mail, a red tunic, a battered round shield, sandals. [body template] Ultra-detailed 8K.
```
Then front, side, 3/4 for each, and:
```text
C24_pose1 (each): standing guard, leaning on the shield, exhausted.
C24_pose2 (each): running away in panic, shield over the head.
```

---

### C25 · The Reich treasurer (new, for "a shortage of oil and money")

**C25_sheet**
```text
A professional animation character turnaround sheet on one wide 3:2 canvas: four full-body views of the same
character in a row, evenly spaced, same scale, aligned on one ground line: front, three-quarter (turned 45
degrees to the left), exact side profile facing left, back. Relaxed A-pose, arms 30 degrees from the body,
hands open, feet slightly apart, orthographic, flat even lighting, no cast shadows, plain flat light warm grey
background (#B9ADA3), no text, no labels.
The character: a cartoon 1940s government accountant, thin and nervous, a bald head with a comb-over,
half-moon reading glasses, sleeve garters on a white shirt, a grey waistcoat, a green visor, grey trousers,
black shoes, a pencil behind one ear. No symbols.
Oversized head about one third of total height, thin torso, big cream-white cartoon hands with four thick
fingers and a thumb, thin stick legs, thick dark outlines, flat cel colours with one soft shade, muted earthy
palette, the exact rendering style of the attached reference. Ultra-detailed 8K.
```

**C25 VIEWS AND POSES** (attach C25_sheet)
```text
1. C25_front / C25_side / C25_34: Same character as the attached sheet. Full-body [front / side profile facing left / three-quarter], relaxed A-pose, orthographic, flat even lighting, plain flat light warm grey background. 8K. (Three separate prompts.)
C25_pose1: turning his empty trouser pockets inside out, a moth flying out, sheepish.
C25_pose2: shaking an empty piggy bank upside down, nothing falls out.
C25_pose3: tapping an empty fuel gauge, sweating.
```

---

### C30 · The Narrator's Hand (prop character, used in many shots)

```text
C30_sheet: One giant cream-white cartoon hand (the same hands as the attached reference character: four thick fingers and a thumb, thick dark outline, flat cel shading with one soft shade), with a short plain cream cuff at the wrist, shown in eight poses in a 4 by 2 grid with space between, all the same size: open palm facing the viewer, back of the hand, pointing finger, flicking finger (about to flick), grabbing (fingers curled), pinching, thumbs up, flat hand sliding sideways. Plain flat light warm grey background, flat even lighting, no shadows, no text. Ultra-detailed 8K.
C30_side: Same hand as the attached image, shown from the side (thumb side) in four poses in a row: open, pointing, grabbing, flicking. Plain flat background. 8K.
```

## 5. More backgrounds (full-screen scenes)

Add part 1's background ending to every prompt (vertical 9:16, same style, empty of people, lower-middle
third clear as a stage, no text, no flags, no maps, no symbols, ultra-detailed 8K).

- **BG17 · High command conference room:** A long conference table with green baize and empty chairs running
  into the depth of the frame, a huge EMPTY wooden map frame on the far wall, tall windows with grey light,
  heavy grey curtains, brass desk lamps, cold grey marble floor. Stern and gloomy. No emblems on the walls.
- **BG18 · The Kremlin office:** A dark wood-panelled office with a long table covered in green cloth, red
  curtains, a big window showing the red brick Kremlin towers and onion domes in snow, a leather sofa, a lamp.
  No emblems.
- **BG19 · Churchill's war rooms:** A cramped underground bunker room: low ceiling with steel beams and pipes,
  bare bulbs in cages, a big EMPTY map board on the wall, a desk with three black telephones, sandbags in one
  corner, a clock, a cot. Warm yellow light.
- **BG20 · The president's office, 1941:** A bright oval office: tall windows with navy-blue curtains, a
  big wooden desk with a radio microphone, a fireplace, a ship model on the mantel, sunlight on a pale carpet.
  No seals, no flags.
- **BG21 · Carrier deck at dawn:** The wooden flight deck of a WW2 aircraft carrier at sea at dawn, seen from
  deck level: the long deck stretching out, an island tower on one side, the Pacific ocean, a pink and gold
  sunrise, wind and spray. No planes (we add them), no flags, no emblems.
- **BG22 · American main street, 1941:** A sunny small-town American main street: a diner, a barber pole, a
  cinema marquee (blank), parked round 1940s cars, trees, a white church steeple far off, bunting. Peaceful
  and cheerful.
- **BG23 · Ship's bridge:** The bridge of a WW2 British battleship: big round windows looking out on a stormy
  grey sea, brass wheel and telegraph levers, voice pipes, charts on a table (blank), rain on the glass.
- **BG24 · The dunes above Dunkirk:** The German side: sand dunes with tufts of grass and barbed wire in the
  foreground, looking down at the wide beach and the sea far below, smoke in the distance. A road ends at a
  barrier in the middle (where the tanks stop).
- **BG25 · Victory avenue:** A grand avenue in an unnamed European capital, cobbles leading to a big stone
  triumphal arch, plain grey banners with NOTHING on them hanging from lamp posts, confetti on the ground,
  empty grandstands. No symbols of any kind.
- **BG26 · An Indian city street, 1940s:** A busy-looking but empty street in a 1940s Indian city: a tram
  line, colonial-era buildings with arches and balconies, a chai stall, a cycle rickshaw, hand-painted shop
  boards (blank), a banyan tree, warm afternoon light. No religious buildings or symbols.
- **BG27 · The Viceroy's hall:** A grand colonial hall with tall white columns, red carpet, a big empty gilded
  chair on a dais, ceiling fans (punkahs), tall windows with Indian sunlight, empty portrait frames on the
  walls.
- **BG28 · The rally ground:** An open maidan (field) in India under a big sky, a simple wooden stage with a
  microphone stand and plain cloth bunting in saffron, white and green, a big neem tree, open space for a
  crowd, warm golden light. No symbols.
- **BG29 · The ashram:** A simple mud-walled hut with a thatched roof, a verandah with a spinning wheel space,
  a mango tree, a dusty courtyard, a clay water pot, a river glimpsed behind, soft morning light. Peaceful.
- **BG30 · Rome's frontier:** A Roman frontier fort on a cold border: a long wooden palisade and stone watch
  tower on a hill, a misty dark forest beyond, campfires flickering far away in the forest, grey sky. Lonely
  and outnumbered.
- **BG31 · The wall through the city:** A European city street cut straight down the middle by a tall grey
  concrete wall topped with barbed wire, running away from the camera into the distance; the left side
  bright, clean and sunny with new shopfronts, the right side grey, dark and crumbling with boarded windows.
  No text, no symbols.
- **BG32 · The Western Reich, moving forward:** A bright clean 1950s-style city: new apartment blocks, round
  shiny cars, neon shapes (no letters), a wide boulevard, blue sky. Optimistic.
- **BG33 · The Eastern Reich, rotting:** The same kind of city gone to rot: cracked grey blocks, mushrooms and
  weeds growing from the walls, a rusty abandoned car, puddles, rats, flies, a grey drizzling sky.
- **BG34 · The empty treasury:** A huge bank vault with its round steel door wide open, empty shelves, empty
  money sacks lying flat, one coin on the floor, cobwebs, a single bare bulb.
- **BG35 · The classroom (map shots):** A 1940s school classroom seen from the teacher's desk: a blackboard
  (empty), a rolled-up pull-down map case above the blackboard, wooden desks, a globe on a shelf, tall windows.
  Warm light.

## 6. More props

Add part 1's prop ending to every prompt (single isolated object, orthographic three-quarter view, plain flat
light warm grey background, same style, no text, no symbols, no flags, 8K). For props that turn in 3D, also
do a front and a side view.

- **PR20 · Pull-down roller map:** An old school pull-down roller map: a wooden roller case with brass end caps
  and a hanging cord pull, the map sheet pulled halfway down, BLANK cream (we draw the map), a wooden batten
  at the bottom.
- **PR21 · Red telephone:** A chunky 1940s black desk telephone with a big rotary dial and a coiled cord.
- **PR22 · Newspaper:** A folded 1940s newspaper, front page with blank headline space and blank columns,
  slightly crumpled.
- **PR23 · Churchill's things:** A fat cigar (unlit), a black homburg hat and a walking stick, separate with
  space between.
- **PR24 · Stalin's pipe:** A curved dark wooden smoking pipe, unlit.
- **PR25 · White flag:** A small white cloth on a stick, crumpled.
- **PR26 · Megaphone:** A 1940s conical tin megaphone with a handle.
- **PR27 · Ice-cream cone:** A waffle cone with three scoops (pink, white, brown), one dripping.
- **PR28 · Deck chair and beach umbrella:** A striped canvas deck chair and a matching tilted beach umbrella,
  separate with space between.
- **PR29 · Block of ice:** A big clear blue block of ice with frosted edges and air bubbles, sized to hold a
  person (empty).
- **PR30 · Spinning wheel (charkha):** A simple wooden Indian spinning wheel with a big spoked wheel and a
  spindle with white thread.
- **PR31 · Empty piggy bank and fuel gauge:** A cracked pink piggy bank, and a round 1940s dial fuel gauge with
  the needle on empty (blank dial face), separate with space between.
- **PR32 · Toy army markers:** A set of small wooden toy army pieces for a map table: grey toy tanks, khaki toy
  tanks, little toy soldiers in grey, khaki and olive, toy ships, little wooden arrows, all painted plainly, no
  symbols, arranged with space between.
- **PR33 · Barbed wire and sandbags:** A coil of barbed wire on wooden X-frames, and a short wall of sandbags,
  separate with space between.
- **PR34 · Cracked stone column:** A white marble Roman column broken in the middle, with cracks and chips,
  the top half tilted.
- **PR35 · Big stamp head:** A giant rubber stamp (like PR03's, but huge, almost as tall as a person), wooden
  handle, red rubber face, blank.
- **PR36 · Radio microphone:** A 1940s chrome broadcast microphone on a desk stand.
- **PR37 · Plane:** A chunky cartoon WW2 propeller fighter plane, toy-like, plain olive paint, NO roundels, NO
  markings, front, side and three-quarter.
- **PR38 · Smoke and dust puffs:** A set of eight separate cartoon smoke and dust cloud puffs in the same
  outlined style (grey smoke, beige dust, white snow puff, black smoke), different sizes, for transitions.

## 7. Shot list, 70 % characters (times on the 1.10x VO)

CHAR = full-screen character scene. MAP = map or globe (still with a character in it). Motion codes from
section 3.

| # | Time | VO | Type | Picture | Move | Assets |
|---|---|---|---|---|---|---|
| 1 | 0.0 | Three decisions stopped Germany | CHAR | Frame 0: the dictator on top of the giant globe against the sunset, planting the grey flag, triumphant | PUSH, POP of the flag | C01 pose3, PR01, PR18, BG01 |
| 2 | 1.6 | from ruling the world map. | CHAR | Close-up: his smug grin; then the camera drops to the three-lever panel at his feet | PUNCH on "map" | C01 expr 2, PR02 |
| 3 | 3.5 | And if you flip them, | CHAR | The narrator's hand flicks the three levers up, clunk clunk clunk; he wobbles | HAND, SHAKE | C30, PR02, C01 |
| 4 | 4.9 | even India's freedom story changes. | CHAR | An Indian city street: the newspaper boy holds up the paper, the student and the marcher look up at the sky, surprised | WHIP, PUSH | C22a, C22b, C22d, PR22, BG26 |
| 5 | 7.5 | What if Germany won World War II? | MAP | The globe spins in the study, stops on grey Europe; title words in red | SPIN | PR01, BG16 |
| 6 | 9.4 | What would our world map look like today? | MAP | The classroom: the pull-down map drops with a bounce showing today's world map (in code), the Cameraman peeks round it | DROP | PR20, C14, BG35 |
| 7 | 12.1 | To answer the what, we first have to answer the how. | CHAR | The war room: the adjutant hands over two folders; the dictator throws "what" over his shoulder and opens "how" | PUSH, HOLD | C18c, C01, PR03, BG02 |
| 8 | 15.4 | Hitler made three massive blunders. | CHAR | Conference room: he stamps three folders with the giant stamp, bang bang bang; behind him, the three generals facepalm one after another | SHAKE on each bang | C01 pose2, PR35, C18a-c pose1, BG17 |
| 9 | 18.0 | First, the attack on the Soviet Union started in summer | CHAR | Fritz in the sunflowers in a deck chair, sunglasses, ice cream; the calendar page says JUNE | PARALLAX | C02 summer, PR27, PR28, PR04, BG03 |
| 10 | 20.3 | but dragged into winter. | CHAR | Snow WIPE: Fritz now frozen in the ice block outside Moscow; Ivan strolls past in his greatcoat, comfortable | WIPE (snow), PUNCH | C02, PR29, C06 pose2, BG04 |
| 11 | 22.8 | Second, at Dunkirk, | CHAR | The dunes: grey tanks roll up to the barrier | PUSH | PR05, PR33, BG24 |
| 12 | 23.9 | he let the British army escape. | CHAR | WHIP to the beach: Tommy and his queue wave goodbye from the little ships | WHIP | C03 pose1 and 5, PR06, BG05 |
| 13 | 26.1 | Third, after Pearl Harbor, | CHAR | Carrier deck at dawn: the aviator pulls down his goggles, plane engines start | PUSH | C19 pose1, PR37, BG21 |
| 14 | 27.5 | he declared war on America. | CHAR | The president's office: the dictator bursts in and slaps the declaration on the desk; FDR's eyebrows shoot up; Uncle Sam behind him rolls up his sleeves | PUNCH, SHAKE | C01 pose7, PR10, C17 pose3, C05 pose3, BG20 |
| 15 | 29.9 | Now flip all three. | CHAR | The hand flips the dictator's whole desk upside down; everything rewinds, VHS-style | HAND, FLIP | C30, C01, BG02 |
| 16 | 31.5 | Germany stops the Soviet Union in the summer itself. | CHAR | The Kremlin office: Stalin jumps back, the pipe flies out of his mouth, and he raises a white napkin; Fritz in sunglasses taps his watch | PUNCH | C16 pose2 and 3, PR24, C02, BG18 |
| 17 | 35.1 | At Dunkirk, the British army gets trapped | CHAR | The lobster trap drops over Tommy on the beach, thunk; he grips the bars | POP, SHAKE | PR08, C03 pose2, BG05 |
| 18 | 37.0 | and America stays out of the war. | CHAR | Uncle Sam closes the front door politely in the dictator's face, then lounges in his armchair with lemonade | PUSH | C05 pose5 and 1, PR17, BG07 |
| 19 | 39.6 | Because at the start, America didn't want to join the war at all. | CHAR | Main street: the family on the porch shake their heads; FDR on the radio says "no, thank you" | WHIP between the two | C20, C17 pose1 and 2, BG22, BG20 |
| 20 | 42.8 | Ireland was neutral, | CHAR | The Irish farmer on his wall, sipping tea, shrugs as a plane buzzes past | PUSH, HOLD | C07 pose1 and 2, PR19, PR37, BG09 |
| 21 | 44.5 | and crossing the English Channel in front of the Royal Navy was still the biggest wall. | CHAR | The Channel: battleships line up like a wall; the Captain on the bridge with binoculars; Churchill on the white cliffs giving the V sign | PARALLAX, PUSH | PR07, C04 pose1, C15 pose1, BG08, BG23 |
| 22 | 49.0 | But with the British army trapped at Dunkirk, the Royal Navy couldn't hold the Channel forever. | CHAR | The Captain pushes against a door that bulges, sweating; Churchill in his bunker slams the table, then sulks in his armchair | SHAKE, PUNCH | C04 pose2, C15 pose3 and 5, BG23, BG19 |
| 23 | 53.0 | Now look at the map. Pan the camera from Europe to Asia. | MAP | The Cameraman pushes his dolly across the war-room map table; our view slides east with him | PUSH (lateral) | C14 pose1, PR11, BG10, map in code |
| 24 | 56.1 | The German Reich spreads from France all the way to the Soviet Union. | MAP | Grey fills the map region by region on the beat; toy grey tanks hop forward | POP on each region | PR32, BG10, map in code |
| 25 | 58.5 | (same line, end) | CHAR | Victory avenue: the dictator jumps for joy as the generals march by in a parade | WHIP, PUSH | C01 pose9, C18, C02 pose6, BG25 |
| 26 | 60.5 | And what about our India? If Britain had fallen, | MAP | The globe turns to India (official boundary); John Bull, standing on it, topples off like a domino | SPIN, POP | PR01, C10 pose1, BG16 |
| 27 | 63.2 | India's independence story would have changed too. | CHAR | The Viceroy's hall: the Raj officer's monocle pops out, he packs his suitcase in a hurry; Gandhi walks calmly past with his staff | PUSH, PUNCH on monocle | C23 pose2 and 3, C21 pose1, BG27 |
| 28 | 65.9 | Bose's Azad Hind Fauj and the fight against Britain, | CHAR | The INA camp: Netaji on the stage, addressing the soldiers; C09a and C09b salute; the Azad Hind flag (in code) rises. Respectful, no gag | PUSH (slow), PARALLAX | C08 pose2 and 1, C09, BG11 |
| 29 | 68.5 | everything would have been different. | CHAR | The rally ground: the four Indian people march forward cheering | PUSH | C22 pose1, BG28 |
| 30 | 70.6 | But now, pull the camera back. Spin the globe. | CHAR | The Cameraman hauls the camera back, then swipes the globe into a spin with dates flicking backwards | SPIN | C14 pose2 and 3, PR11, PR01, BG16 |
| 31 | 73.8 | Holding such a huge empire is not easy. | CHAR | The dictator sits on the overstuffed suitcase; it bursts and he flies off | POP, SHAKE | C01 pose4, PR13, plain |
| 32 | 75.9 | Remember the Roman Empire? | CHAR | The Roman forum: the emperor plants his standard, proud | PUSH | C11 pose1, PR14, BG13 |
| 33 | 77.9 | In 117 AD, it was just as big. | MAP | The parchment in the candle-lit study, the empire at its biggest, "117 AD" | PUSH | BG12, map in code |
| 34 | 79.9 | One flag, different people, different languages. | CHAR | The four peoples crowd round the emperor, arguing in four scripts; he covers his ears | PUNCH | C12a-d pose1, C11 pose2, BG13 |
| 35 | 83.1 | It became too hard to hold, | CHAR | The frontier fort at night: two exhausted legionaries lean on their shields; campfires multiply in the forest | PUSH, HOLD | C24 pose1, BG30 |
| 36 | 85.0 | and it split into East and West. | MAP | The parchment tears down the middle, rip; the emperor (on top) is stretched in two directions | SHAKE | BG12, C11 pose4, map in code |
| 37 | 87.4 | In the best case, the same thing happens to Germany. | CHAR | The war room: the dictator gulps as the generals look at him | PUNCH | C01 expr 4, C18 pose3, BG02 |
| 38 | 90.3 | One Eastern Reich, one Western Reich. | CHAR | The wall through the city: the two dictator twins back to back on either side of the wall | PUSH | C01 pose12, BG31 |
| 39 | 92.6 | One moves forward, one rots from inside. | CHAR | WHIP left: the Western twin strolls down a bright boulevard; WHIP right: the Eastern twin holds the rotting apple, a worm pops out | WHIP x2 | C01, BG32, BG33, PR15 |
| 40 | 95.4 | Resistance, | CHAR | The night street: the three resistance fighters, arms crossed, defiant | PUSH | C13 pose3, BG14 |
| 41 | 96.4 | freedom movements, | CHAR | A crowd of the peoples marching, fists up | WHIP | C22, C12, C13 |
| 42 | 97.5 | and a shortage of oil and money. | CHAR | The treasurer turns out his empty pockets in the empty vault; then the dry oil field, a tumbleweed rolls | WHIP | C25 pose1, BG34, BG15, PR16 |
| 43 | 99.0 | The empire breaks apart. | MAP | The grey map on the roller map cracks like glass and shatters | SHAKE | PR20, BG35, map in code |
| 44 | 100.5 | And in the end, Germany is right back where it started. | MAP | The globe on the desk, only Germany grey; the dictator, tiny, sits sulking on top of Germany; the hand flicks the levers back down, which is frame 0's set, so it loops | PUSH, HAND | PR01, C01 pose11, PR02, C30, BG16 |

Count: 44 shots, 35 CHAR and 9 MAP. The MAP shots add up to about 22 s of the 104 s: about 21 % map and
79 % characters, so we're under the 30 % ceiling. To bring maps up to a full 30 %, shots 2, 25 and 39 can
each become a map shot without changing anything else.

## 8. Generation order

1. C01 sheet, views, expressions, poses (he's in 15 shots)
2. C30 hand, C18 generals, C14 Cameraman: they appear across the whole video
3. The blunders: C02, C03, C06, C16, C17, C19, C05, BG17 to BG24, PR27 to PR29, PR35, PR37
4. The middle: C04, C07, C15, C20, BG19, BG22, BG23, BG25
5. India: C08, C09, C10, C21, C22, C23, BG26 to BG29, PR30
6. Rome and the end: C11, C12, C13, C24, C25, BG30 to BG35, PR20 to PR26, PR31 to PR34, PR36, PR38

Send each batch when it's done. I'll start the 3D build with C01 as soon as his sheet and views are in.
