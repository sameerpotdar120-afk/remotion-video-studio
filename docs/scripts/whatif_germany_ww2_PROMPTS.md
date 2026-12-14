# What if Germany won WW2: VO analysis, shot list and GPT image prompts

For the English Short with the creator's FINAL script (`whatif_germany_ww2_en_FINAL.md`). This video is
edited like the reference cartoon Short, not like our documentary maps: 3D toon characters in the same style
as the Saddam test (`tools/saddam3d`), painted 2D backgrounds behind them, 3D props, and maps drawn in code.

## 1. The VO

- File: `public/ww2/audio/vo_orig.mp3` (the original, 1:54.3), and `public/ww2/audio/vo_110.wav` (sped up
  1.10x with rubberband, pitch kept: **1:43.9**). Word timings: `public/ww2/audio/vo110_words.json`
- The read matches the final script word for word. No retakes, no stumbles, clean digital silence between
  lines. Whisper hears "Azad Hind Forge"; the read is fine, it's the transcriber
- Pace after the speed-up: 308 words in 103.5 s, about 179 wpm. The reference ran 166 wpm, so ours is a
  little quicker and about 14 s longer (fine for Shorts, but it needs more shot changes to hold)
- Gaps between lines after the speed-up: about 0.33 to 0.8 s. The longest (0.8 s) is at 6.6 s, between the
  hook and "What if Germany won World War 2?". Cut most of it in the edit
- Level: -31.8 LUFS integrated, peak -8.4 dBFS. That's quiet: the mix needs about +17 dB of gain with a
  limiter to reach about -14 LUFS for Shorts
- The VO says the camera directions out loud ("Pan the camera from Europe to Asia", "pull the camera back.
  Spin the globe"). We make that a gag: a tiny newsreel **Cameraman** character obeys the narrator on those
  lines (C14 below)

## 2. How this video is built

- **Characters: 3D**, built from the images below with the Saddam pipeline (`tools/saddam3d`: build, rig
  with fingers, talking mouth, keyed acting, springs). To keep 14 characters doable, **every character uses
  the same body template**: big head, compact torso, oversized cream-white hands with four fingers and a
  thumb, thin stick legs, small rounded shoes. One rig serves all of them; only the head, hair, costume and
  hats change. The prompts below keep everyone on that template on purpose
- **Backgrounds: painted 2D plates** (like the reference), placed behind the 3D characters as layered cards
  with a slow camera push. They come out of GPT empty, with no people in them
- **Props: 3D**, built from the prop images
- **Maps: drawn in code** (Natural Earth, India's official boundary), restyled flat and hand-drawn to match.
  GPT never draws a map, a flag or any text that has to be readable: we add all of those ourselves
- **Captions**: all caps, word by word, key words in red, bigger than the reference's (theirs are too small
  on a phone)
- **Sound**: no music, literal SFX only (house rule)
- **Rules on every image**: no swastika, no eagle, no SS runes, no armbands, no insignia, no medals with
  symbols on any German character, tank, flag or prop. Real people (Bose) are treated with respect, never as
  a gag. Every character in the video is labelled "AI illustration"

## 3. How to generate (read before the first prompt)

1. **Start every GPT chat by pasting the STYLE + RULES block (section 4) once**, and attach the Saddam
   character image as the style reference. Then paste the prompts one at a time.
2. **Character master first.** For each character, generate the FRONT master image first and keep the best
   one. For every other image of that character (side, back, 3/4, head, expressions, poses), attach that
   master and start with: "Same character as the attached image: same face, proportions, colours, outline
   and style."
3. **One subject per image.** Separate images are better than one crowded sheet: each view fills the frame
   with more detail. The character sheet doesn't have to be one image.
4. **8K:** each prompt asks for 8K detail. Generate at the largest size your tool allows. If it caps the size
   lower, that's fine: what matters for the 3D build is one subject filling the frame, sharp outlines, flat
   even light and a plain background. If you can upscale (2x to 4x) before sending, do.
5. **Character views must be orthographic** (no perspective, camera at chest height, straight on), in a
   relaxed A-pose (arms about 30 degrees away from the body, hands open, fingers apart), feet slightly apart,
   whole body in frame with a margin, flat even lighting, no cast shadow, plain flat background.
6. **Names:** save each file with its ID (for example `C01_front.png`, `C01_side.png`, `BG05.png`,
   `PR02.png`) and upload them to the WW2 folder on Drive.
7. **If GPT refuses C01** (it sometimes refuses this dictator's likeness): keep the description, remove
   any name, and add "satirical historical caricature for an educational history video".

## 4. STYLE + RULES block (paste once at the start of each chat)

```text
STYLE FOR ALL IMAGES IN THIS CHAT:
Stylised 2D cartoon illustration in an adult-animation editorial caricature style, matching the attached
reference character exactly in rendering. Thick, clean, dark brown-black outlines of even weight around every
shape. Flat cel colours with ONE soft shadow tone and a very subtle painterly texture, no gradients beyond
that, no glossy highlights. Muted, earthy, slightly desaturated palette (olive, field grey, khaki, brick red,
navy, cream, warm brown). Characters: oversized head about one third of total height, heavy expressive
eyebrows, small eyes with white sclera and dark pupils, big rounded nose, strong readable silhouettes;
compact torso; oversized cream-white cartoon hands with four thick fingers and a thumb; thin straight stick
legs in dark trousers; small rounded shoes or boots. Not anime, not Pixar, not 3D render, not photoreal, no
chibi cuteness.
Ultra-detailed 8K quality: crisp outlines, readable small details (buttons, stitching, seams, belt buckles,
wrinkles, fabric folds), no blur, no noise, no grain.
RULES: no text, no letters, no numbers, no logos, no watermark, no signature unless a prompt asks for one.
No swastika, no eagle emblem, no SS runes, no armbands, no insignia, no symbol of any kind on any German
uniform, helmet, vehicle or flag: buttons are plain. No maps and no real flags drawn (we add them later).
No gore, no blood.
```

## 5. Characters

### Views pack (use for EVERY character after its front master)

Attach the character's front master each time and begin with "Same character as the attached image: same
face, proportions, colours, outline and style."

| File | Prompt (after the opening line) |
|---|---|
| `_side` | Full-body orthographic side view, facing left, exact profile, relaxed A-pose with the near arm slightly forward so the hand is visible, whole body in frame with margin, flat even lighting, no cast shadow, plain flat light warm grey background (#B9ADA3). 8K detail. |
| `_back` | Full-body orthographic back view, relaxed A-pose, arms 30 degrees from the body, whole body in frame, flat even lighting, no cast shadow, plain flat light warm grey background (#B9ADA3). Show the back of the hair, collar, seams, belt and boots clearly. 8K detail. |
| `_34` | Full-body three-quarter view (turned 45 degrees to the left), relaxed A-pose, orthographic, whole body in frame, flat even lighting, no cast shadow, plain flat light warm grey background (#B9ADA3). 8K detail. |
| `_head_front` | Close-up of the head and neck only, straight front, neutral expression, mouth closed, filling the frame, orthographic, flat even lighting, plain flat light warm grey background. Show every detail of the hair strands, eyebrows, moustache, ears and skin shading. 8K detail. |
| `_head_side` | Close-up of the head and neck only, exact side profile facing left, neutral, mouth closed, filling the frame, orthographic, flat even lighting, plain flat light warm grey background. 8K detail. |
| `_expressions` | Six head close-ups of this character in a 3 by 2 grid, clearly separated with space between them, same size and angle (front): 1 angry shouting with mouth wide open, 2 smug grin, 3 shocked with mouth in an O, 4 worried and sweating, 5 laughing, 6 eyes closed in disappointment. Plain flat light warm grey background. 8K detail. |
| `_hands` | The character's two hands only, large, filling the frame, in a 3 by 2 grid with space between: open palm front, open palm back, fist, pointing finger, thumbs up, gripping (holding an invisible rod). Same cream-white cartoon hands, same outline. Plain flat background. 8K detail. |

`_hands` only needs doing once (C01): everyone shares the hands. The others need `_front`, `_side`,
`_back`, `_34`, `_head_front`, `_head_side` and `_expressions`.

### C01 · The Dictator (main character, in most shots)

Palette: tunic field grey-green #6E7262, trousers dark grey #3A3A38, boots black #1E1C1B, skin #F1DCC2, hair
dark brown #3B2A20, moustache black #1A1614, hands cream #F3EEE4.

**C01_front (master):**
```text
Full-body orthographic front view of a satirical cartoon caricature of a 1940s German dictator, standing in a
relaxed A-pose with arms 30 degrees away from the body and hands open, feet slightly apart, whole body in frame
with a margin, flat even lighting, no cast shadow, plain flat light warm grey background (#B9ADA3).
Face: pale skin, oversized head, dark brown hair parted on one side with a long fringe sweeping diagonally
across the forehead, a small square black toothbrush moustache under a big rounded nose, intense slightly
bulging eyes under heavy dark brows pulled into a frown, faint bags under the eyes, a narrow chin, a tense
tight mouth.
Clothes: a field grey-green double-breasted military tunic with plain grey buttons and four pockets, a stiff
collar with NO badges, a dark brown leather belt with a plain square buckle and a thin cross strap over the
right shoulder, dark grey trousers, tall polished black boots.
NO swastika, NO armband, NO eagle, NO medals, NO insignia of any kind: plain buttons only.
Oversized cream-white cartoon hands with four fingers and a thumb, thin legs, small boots, exactly the
proportions and rendering of the attached reference character. Ultra-detailed 8K.
```

**C01 extra poses** (attach C01_front, begin with the "Same character" line). These are posing references
for the animation, not for the build:
1. Sitting at a desk, elbows on the desk, fingers steepled under his nose, eyes narrowed, plotting. Show only
   him and a plain desk edge. Plain background.
2. Bringing a big rubber stamp down with both hands, arms high, gritted teeth, proud. Plain background.
3. Hugging an enormous overstuffed bundle against his chest, legs buckling, sweating, eyes popping. Plain
   background.
4. Standing triumphant, one fist on his hip, the other hand raised high as if holding a flagpole, chin up,
   chest out. Plain background.
5. Slumped on a chair, head in his hands, defeated. Plain background.
6. Pointing angrily off to the right while shouting, with spit flying. Plain background.

C01 East and West twins (for "One Eastern Reich, one Western Reich") are the same 3D model recoloured. No new
images needed.

### C02 · Fritz, the German soldier

Palette: tunic field grey #707565, helmet #5F6458, boots #23201E, skin #F0D7BC, bread bag khaki #A38F68.

**C02_front (master):**
```text
Full-body orthographic front view of a cartoon WW2 German infantry soldier, young, round-faced, a bit dim and
eager, big ears, freckles, wide innocent eyes, relaxed A-pose with arms 30 degrees from the body, hands open,
whole body in frame, flat even lighting, no cast shadow, plain flat light warm grey background (#B9ADA3).
Clothes: a plain field grey M1936-style wool tunic with four pockets and plain grey buttons, a plain grey steel
helmet with NO decals or emblems, a black leather belt with ammunition pouches, a khaki bread bag on the hip,
a canteen, dark grey trousers tucked into short black jackboots. A simple bolt-action rifle slung on the back.
NO insignia, NO eagle, NO runes, NO symbols anywhere.
Oversized cream-white cartoon hands, thin legs, small boots, the same proportions and rendering as the
attached reference character. Ultra-detailed 8K.
```

**C02 costume variants** (attach C02_front):
- `C02_summer`: same soldier in summer: tunic off, sleeves of a pale grey shirt rolled up, helmet pushed
  back, round black sunglasses, a sunburnt nose, holding an ice-cream cone, grinning. Full body, front,
  A-pose-ish, plain background.
- `C02_winter`: same soldier freezing in December: the same thin summer tunic covered in frost, icicles
  hanging from the helmet rim and his nose, snow piled on the helmet and shoulders, blue-tinged skin, teeth
  chattering, hugging himself. Full body, front, plain background.

### C03 · Tommy, the British soldier

Palette: battledress khaki-brown #8A7650, helmet #6E6446, webbing #B7A982, skin #F2D4B8, moustache ginger
#B0622E.

**C03_front (master):**
```text
Full-body orthographic front view of a cartoon WW2 British Army soldier ("Tommy"), cheerful and plucky, a
ginger walrus moustache, rosy cheeks, freckles, a big grin, relaxed A-pose with arms 30 degrees from the body,
hands open, whole body in frame, flat even lighting, no cast shadow, plain flat light warm grey background
(#B9ADA3).
Clothes: a khaki-brown wool battledress blouse with two chest pockets and plain buttons, pale khaki webbing
straps with pouches, a shallow wide-brimmed "Brodie" steel helmet with a chin strap, khaki trousers with
gaiters, brown ankle boots. A simple rifle slung on the back. No badges.
Oversized cream-white cartoon hands, thin legs, small boots, the same proportions and rendering as the
attached reference character. Ultra-detailed 8K.
```

### C04 · The Royal Navy Captain

Palette: coat navy #1F2A44, buttons gold #C9A24A, cap white #F2F0EA, beard white #EDE9E0, skin #F0CFB3.

**C04_front (master):**
```text
Full-body orthographic front view of a cartoon WW2 Royal Navy captain, stout and proud, a big bushy white beard
and moustache, ruddy cheeks, bushy white eyebrows, stern eyes, relaxed A-pose with arms 30 degrees from the
body, hands open, whole body in frame, flat even lighting, no cast shadow, plain flat light warm grey
background (#B9ADA3).
Clothes: a navy-blue double-breasted naval coat with two rows of gold buttons, plain gold rings on the cuffs,
a white peaked cap with a black band and a plain gold badge shape (no readable emblem), a white shirt and black
tie, navy trousers, black shoes. Binoculars on a strap round his neck.
Oversized cream-white cartoon hands, thin legs, small shoes, the same proportions and rendering as the
attached reference character. Ultra-detailed 8K.
```

### C05 · Uncle Sam

Palette: tailcoat navy #26386B, trousers red #A8322D and white #EDE8DC stripes, hat white #EDE8DC with a blue
band #26386B and white stars, bow tie red #A8322D, goatee white #EEEAE2, skin #F1D7BF.

**C05_front (master):**
```text
Full-body orthographic front view of a cartoon Uncle Sam, the traditional American personification: tall,
thin, a long white goatee, white hair, bushy white eyebrows, a long nose, a wry knowing look, relaxed A-pose
with arms 30 degrees from the body, hands open, whole body in frame, flat even lighting, no cast shadow, plain
flat light warm grey background (#B9ADA3).
Clothes: a tall white top hat with a blue band dotted with small white stars and red and white vertical
stripes on the crown, a navy-blue swallow-tail coat with brass buttons, a white shirt with a high collar, a red
bow tie, a white waistcoat, red-and-white vertically striped trousers, black shoes.
Oversized cream-white cartoon hands, thin legs, small shoes, the same proportions and rendering as the
attached reference character. Ultra-detailed 8K.
```

**C05 extra poses:** (1) sitting back in an armchair with his feet up on a footstool, reading a newspaper,
a glass of lemonade beside him, totally relaxed; (2) arms crossed, shaking his head firmly, eyes closed;
(3) rolling up his sleeves with a determined frown.

### C06 · Ivan, the Soviet soldier

Palette: tunic olive-khaki #7D7A52, cap #6E6B47, boots #2A2622, skin #EFD3B6, moustache dark brown #4A3424.

**C06_front (master):**
```text
Full-body orthographic front view of a cartoon WW2 Soviet Red Army soldier, broad-shouldered and tough, a
thick dark brown moustache, a square jaw, heavy brows, a stubborn frown, relaxed A-pose with arms 30 degrees
from the body, hands open, whole body in frame, flat even lighting, no cast shadow, plain flat light warm grey
background (#B9ADA3).
Clothes: an olive-khaki pullover tunic (gymnastyorka) with a standing collar and two chest pockets, a brown
belt with a plain buckle, a matching olive side cap (pilotka) with a small plain red star, olive breeches,
tall black boots, a rolled grey greatcoat worn across the body like a sash. A simple rifle on the back.
Oversized cream-white cartoon hands, thin legs, small boots, the same proportions and rendering as the
attached reference character. Ultra-detailed 8K.
```

**C06 extra pose:** startled, holding up both hands in surrender, a small plain white cloth in one hand.

### C07 · The Irish Farmer

Palette: jacket tweed brown #7B6A4E, cap grey tweed #6F6A60, wellies green #3F5A3A, skin #F2D2B6, sideburns
red-grey #9B6A4C.

**C07_front (master):**
```text
Full-body orthographic front view of a cartoon 1940s Irish farmer, an elderly, calm, unbothered man, bushy
reddish-grey sideburns, twinkling eyes, a relaxed half smile, relaxed A-pose with arms 30 degrees from the
body, hands open, whole body in frame, flat even lighting, no cast shadow, plain flat light warm grey
background (#B9ADA3).
Clothes: a grey tweed flat cap, a brown tweed jacket with elbow patches over a knitted cream jumper, a
collarless shirt, baggy brown trousers held up with string, tall dark-green rubber wellington boots.
Oversized cream-white cartoon hands, thin legs, the same proportions and rendering as the attached reference
character. Ultra-detailed 8K.
```

**C07 extra pose:** sitting on a dry-stone wall, holding a teacup and saucer, sipping calmly, eyes closed,
completely ignoring everything.

### C08 · Netaji Subhas Chandra Bose (real person: respectful, never a gag)

Palette: uniform khaki #9C8A5C, cap #8E7D52, belt brown #5A3E26, skin #C99A72, glasses frame dark #2B2420.

**C08_front (master):**
```text
Full-body orthographic front view of a respectful, dignified cartoon portrait of Netaji Subhas Chandra Bose,
the Indian independence leader, in the same stylised caricature style as the attached reference but noble and
heroic, not comic: a round face, a receding hairline, calm determined eyes behind round wire-rimmed glasses, a
firm closed mouth, medium-brown Indian skin tone, standing straight in a relaxed A-pose with arms 30 degrees
from the body, hands open, whole body in frame, flat even lighting, no cast shadow, plain flat light warm grey
background (#B9ADA3).
Clothes: the khaki military uniform of the Indian National Army (Azad Hind Fauj): a khaki tunic with an open
collar and four pockets, plain buttons, a brown leather Sam Browne belt with a cross strap, khaki breeches,
tall brown riding boots, and a khaki peaked cap with a plain badge shape (no readable emblem).
Oversized cream-white cartoon hands, thin legs, the same proportions and rendering as the attached reference
character. Ultra-detailed 8K.
```

**C08 extra poses:** (1) a crisp military salute, chin up, proud; (2) addressing a crowd, one arm raised
forward with an open hand, mouth open mid-speech, inspiring; (3) standing with his hands behind his back,
looking into the distance.

### C09 · Azad Hind Fauj soldiers (two characters)

**C09a_front (master):**
```text
Full-body orthographic front view of a cartoon WW2 soldier of the Indian National Army (Azad Hind Fauj), a
young Sikh man with a neat black beard and a khaki turban, proud and brave, medium-brown skin, relaxed A-pose
with arms 30 degrees from the body, hands open, whole body in frame, flat even lighting, no cast shadow, plain
flat light warm grey background (#B9ADA3). Khaki tunic with plain buttons, khaki shorts, puttees, brown ankle
boots, a brown belt with pouches, a rifle on the back. Respectful, heroic, not comic.
Oversized cream-white cartoon hands, thin legs, the same proportions and rendering as the attached reference
character. Ultra-detailed 8K.
```

**C09b_front (master):**
```text
Full-body orthographic front view of a cartoon WW2 soldier of the Rani of Jhansi Regiment of the Indian
National Army, a young Indian woman with her hair in a bun under a khaki side cap, determined, medium-brown
skin, relaxed A-pose with arms 30 degrees from the body, hands open, whole body in frame, flat even lighting, no
cast shadow, plain flat light warm grey background (#B9ADA3). Khaki shirt with plain buttons, khaki breeches,
puttees, brown boots, a brown belt with pouches, a rifle on the back. Respectful, heroic, not comic.
Oversized cream-white cartoon hands, thin legs, the same proportions and rendering as the attached reference
character. Ultra-detailed 8K.
```

### C10 · John Bull (British personification, for "If Britain had fallen")

Palette: coat blue #2C3B66, waistcoat red/white/blue Union pattern (drawn in code later: ask for a plain red
waistcoat #A8322D), hat black #1F1D1C, skin #F2CDB0, sideburns brown #6B4A32.

**C10_front (master):**
```text
Full-body orthographic front view of a cartoon John Bull, the traditional British personification: a stout,
portly, red-faced middle-aged gentleman with bushy brown mutton-chop sideburns, a proud stiff upper lip, a
double chin, relaxed A-pose with arms 30 degrees from the body, hands open, whole body in frame, flat even
lighting, no cast shadow, plain flat light warm grey background (#B9ADA3).
Clothes: a short black top hat, a navy-blue tailcoat with brass buttons, a plain red waistcoat stretched over
his belly, a white cravat, buff-coloured breeches, tall black riding boots with tan tops.
Oversized cream-white cartoon hands, thin legs, the same proportions and rendering as the attached reference
character. Ultra-detailed 8K.
```

**C10 extra pose:** toppling backwards like a falling domino, arms flailing, hat flying off, mouth open in
shock.

### C11 · The Roman Emperor

Palette: toga cream #EDE3CC with a purple border #5E2D5E, armour bronze #A57C3E, laurel green #6F8A4A, skin
#EBC9A6, hair grey #8C8579.

**C11_front (master):**
```text
Full-body orthographic front view of a cartoon Roman emperor (a generic emperor, not a specific person):
middle-aged, short grey hair in a fringe, a golden-green laurel wreath, a proud self-satisfied expression with
raised eyebrows, a strong nose, relaxed A-pose with arms 30 degrees from the body, hands open, whole body in
frame, flat even lighting, no cast shadow, plain flat light warm grey background (#B9ADA3).
Clothes: a bronze muscled breastplate over a short red tunic, a cream toga with a purple border draped over
one shoulder, leather strap skirt (pteruges), brown sandals laced up the shins.
Oversized cream-white cartoon hands, thin legs, the same proportions and rendering as the attached reference
character. Ultra-detailed 8K.
```

### C12 · Peoples of the Roman Empire (four characters, for "different people, different languages")

Generate each one separately (C12a to C12d) with this base, changing only the person:
```text
Full-body orthographic front view of [PERSON], standing in a relaxed A-pose with arms 30 degrees from the
body, hands open, mouth open mid-sentence as if arguing, whole body in frame, flat even lighting, no cast
shadow, plain flat light warm grey background (#B9ADA3). Oversized cream-white cartoon hands, thin legs, the
same proportions and rendering as the attached reference character. Ultra-detailed 8K.
```
- C12a: a cartoon ancient Egyptian man under Roman rule: a shaved head, kohl-lined eyes, a white linen kilt,
  a broad bead collar, sandals
- C12b: a cartoon ancient Gaul: long blond braided moustache and hair, a checked woollen cloak, trousers,
  a torc round his neck
- C12c: a cartoon ancient Greek philosopher: a long grey beard, a blue himation draped over one shoulder,
  holding a scroll
- C12d: a cartoon ancient Briton woman: red hair in two braids, a green woollen dress with a brooch, a
  checked shawl

### C13 · The Resistance Fighter

Palette: beret black #1E1D1C, turtleneck dark grey #3C3D3F, coat brown #6A5038, scarf red #9E3A2E, skin
#F1D4B9.

**C13_front (master):**
```text
Full-body orthographic front view of a cartoon WW2 European resistance fighter, a young woman with short dark
hair under a black beret, a sharp determined look, a small scar on one cheek, relaxed A-pose with arms 30
degrees from the body, hands open, whole body in frame, flat even lighting, no cast shadow, plain flat light
warm grey background (#B9ADA3). A dark grey turtleneck, a worn brown leather jacket, a red scarf, dark
trousers, lace-up boots, a small satchel, a plain white cloth armband with nothing on it.
Oversized cream-white cartoon hands, thin legs, the same proportions and rendering as the attached reference
character. Ultra-detailed 8K.
```

### C14 · The Cameraman (running gag: he obeys "pan the camera" and "pull the camera back")

Palette: flat cap checked brown #7A6248, waistcoat #5B4A3A, shirt #E8E0D0, braces red #9E3A2E, skin #F1D2B4.

**C14_front (master):**
```text
Full-body orthographic front view of a tiny cartoon 1940s newsreel cameraman, short and wiry, his flat cap
turned backwards, a cigarette-free chewing-gum smile, a pencil behind one ear, big eager eyes, relaxed A-pose
with arms 30 degrees from the body, hands open, whole body in frame, flat even lighting, no cast shadow, plain
flat light warm grey background (#B9ADA3). A white shirt with rolled sleeves, red braces, an unbuttoned brown
waistcoat, baggy grey trousers, scuffed brown shoes.
Oversized cream-white cartoon hands, thin legs, the same proportions and rendering as the attached reference
character. Ultra-detailed 8K.
```

**C14 extra poses:** (1) pushing a camera dolly with all his weight, leaning forward, legs straining; (2)
pulling the camera backwards, heels dug in; (3) spinning a big globe with one big swipe of his hand, grinning.

## 6. Backgrounds (painted 2D plates, vertical, empty of people)

Add this to the end of every background prompt:
```text
Vertical 9:16 composition, painted in the same cartoon style (thick dark outlines on the main shapes, flat
cel colours with one soft shade, muted earthy palette, subtle painterly texture). Empty of people and
characters. Leave the lower-middle third clear and fairly simple as a stage where characters will stand.
No text, no letters, no flags, no maps, no symbols. Ultra-detailed 8K.
```

- **BG01 · Frame 0 sky:** A dramatic golden-hour sky seen from high up: huge warm orange and cream clouds
  lit from below, a pale sun low on the horizon, the faint curve of the Earth at the bottom edge, small
  birds far away. (A 3D globe with the dictator on top sits in front of it.)
- **BG02 · The dictator's war room:** A gloomy 1940s war-room office seen straight on from desk height: a
  heavy dark wooden desk across the bottom of the frame with a green banker's lamp, a black telephone, an
  inkwell and scattered papers; behind it a dark wood-panelled wall with a big EMPTY wooden picture frame
  (where our map will go), a tall window on the right with grey rain clouds outside, heavy dark red curtains.
  Cold grey daylight with warm lamp light.
- **BG03 · Eastern front, summer:** A sunny summer steppe: a huge field of tall bright sunflowers, a dusty
  dirt road running into the distance, a few white birch trees, a tiny thatched village far away, deep blue
  sky with fluffy white clouds. Warm and bright.
- **BG04 · Outside Moscow, December:** The same kind of open landscape in deep winter: thick snow
  everywhere, a blizzard blowing sideways, frozen birch trees, a frozen dirt road with abandoned wheel
  ruts, and far in the distance the faint grey silhouettes of onion domes and church towers. Cold blue-grey
  light, heavy snow clouds.
- **BG05 · Dunkirk beach, May 1940:** A wide flat sandy beach with low dunes and tufts of grass, the long
  wooden and concrete pier (mole) stretching out into a grey-green sea, black smoke columns rising from the
  town far behind on the left, small boats dotted on the water, a hazy pale sky. (Leave the waterline clear
  for our 3D boats.)
- **BG06 · Pearl Harbor, distant:** A tropical harbour at a distance across calm blue water: green
  volcanic hills, palm trees on the near shore, a few dark columns of smoke rising far away over the
  harbour, a clear Pacific sky. Calm in the foreground, trouble far away. No ships close up, no fire close
  up.
- **BG07 · Uncle Sam's living room, 1941:** A cosy small-town American living room: a comfy red armchair
  with a footstool, a big wooden floor radio, a side table, striped wallpaper, a window showing a white
  picket fence, a green lawn and a sunny street. Warm, peaceful, safe.
- **BG08 · The English Channel and the white cliffs of Dover:** Standing on the French side of the sea
  looking across a rough grey-green Channel towards the tall white chalk cliffs of Dover with green grass on
  top, waves crashing, gulls, a stormy sky breaking into light over England. (Our 3D battleships form a
  wall across the water.)
- **BG09 · Irish countryside:** Rolling bright green Irish hills divided by grey dry-stone walls, a white
  cottage with a thatched roof, a few sheep, soft drizzle clouds, a rainbow faintly behind. Peaceful and a
  bit funny in its calm.
- **BG10 · The map table:** A big wooden map table seen from directly above, filling the frame: dark worn
  wood with brass corner fittings, a large blank cream parchment sheet pinned flat in the middle covering
  most of the table (EMPTY, no map drawn), a magnifying glass, a pair of brass dividers, a few toy wooden
  markers and a mug at the edges. Warm lamp light from one side.
- **BG11 · Azad Hind Fauj camp, 1944:** A jungle clearing in the Burma hills: tall bamboo and broad-leafed
  trees, khaki tents in a row, a small wooden platform with steps (a speaker's stage) in the middle, a
  parade ground of red earth, misty green hills behind, warm morning sun. Respectful and heroic in mood.
- **BG12 · The old study (Rome):** A candle-lit study desk seen from the front at desk height: a dark
  wooden desk, a tall dripping candle in a brass holder on the left, an old blank cream parchment sheet
  spread flat across the desk (EMPTY, no map), a quill and inkpot, a Roman short sword lying on the desk, a
  dark stone wall behind. Warm candlelight.
- **BG13 · The Roman forum:** A busy-looking but empty Roman forum: white marble columns and temples, a
  triumphal arch, terracotta roofs, potted cypress trees, stone paving, bright Mediterranean sun, a deep
  blue sky.
- **BG14 · Occupied town at night:** A narrow cobblestone European street at night: tall old townhouses
  with shuttered windows, one warm lit window, a gas street lamp, posters peeled off the walls (blank), a
  bicycle leaning against a wall, mist. Dark blue night with yellow lamp light.
- **BG15 · The dry oil field:** A dusty brown oil field: a rusty old oil derrick, empty rusty barrels lying
  on their sides, cracked dry earth, a tumbleweed, heat haze, a pale washed-out sky. Empty and broke.
- **BG16 · The globe desk (opening and ending):** A dark wooden study desk at night under a single warm desk
  lamp, seen from slightly above: books stacked on one side, a closed red book, a fountain pen, three plain
  red cardboard folders in a neat pile, empty space in the middle of the desk for a big desk globe. Moody
  and quiet.

## 7. Props (for 3D)

Add this to the end of every prop prompt:
```text
Shown as a single isolated object, orthographic three-quarter view from slightly above, whole object in frame
with a margin, flat even lighting, no cast shadow, plain flat light warm grey background (#B9ADA3). Same
cartoon style: thick dark outlines, flat cel colours with one soft shade, muted earthy palette, chunky toy-like
proportions. No text, no letters, no symbols, no flags. Ultra-detailed 8K.
```
For any prop that has to turn in 3D (globe, tank, ships, lever panel, camera), also make a straight-front
and a straight-side image of it with the same prompt, changing "three-quarter view" to "front view" or
"side view".

- **PR01 · Desk globe:** A big old-fashioned desk globe on a carved wooden stand with a curved brass
  meridian ring, the sphere itself PLAIN pale blue with no continents drawn (we add our own map).
- **PR02 · The decision panel:** A brass control panel on a wooden base with three big chunky toggle
  levers side by side, each with a round red knob, all three in the DOWN position, three blank round brass
  plaques under them, rivets and a small red warning lamp on top. (We add 1, 2, 3 in code.)
- **PR03 · Blunder folders and the stamp:** Three thick red cardboard file folders stacked slightly fanned
  out, with blank white labels; next to them a big chunky wooden rubber stamp with a red ink pad. (We add
  the text in code.)
- **PR04 · Desk flip calendar:** A chunky wooden desk calendar with big flip pages on two metal rings, the
  top page blank white (we print JUNE and DECEMBER on it in code).
- **PR05 · Tank:** A chunky cartoon WW2 medium tank, short and round like a toy, plain field-grey paint
  with NO crosses or markings, fat tracks, a short gun, an open hatch on the turret.
- **PR06 · The little ships of Dunkirk:** Three separate small cartoon boats in a row with space between:
  a little red-and-white fishing boat with a wheelhouse, a white private motor yacht, and a small paddle
  steamer with a tall funnel.
- **PR07 · Battleship:** A chunky cartoon WW2 British battleship, short and fat like a bathtub toy, grey
  hull, two big gun turrets, a tall superstructure and funnel, NO flag, NO numbers.
- **PR08 · The trap:** A huge old-fashioned wooden lobster trap cage, big enough for a person, with a
  wooden frame, rope netting, and a door that drops shut.
- **PR09 · Stop sign:** A red octagonal road stop sign on a grey metal post, slightly bent, with a blank
  white border (we add the word in code).
- **PR10 · The declaration:** A long formal paper scroll unrolling, with a red wax seal (plain, no emblem)
  and a ribbon, and blank lines where the writing would be.
- **PR11 · Newsreel camera:** A 1940s newsreel movie camera with two big round film reels on top, a hand
  crank, a lens hood, mounted on a wooden tripod on a little wheeled dolly.
- **PR12 · The storybook:** A thick old storybook, shown twice side by side: closed (a worn saffron-orange
  cloth cover with blank gold-framed space for a title and a small decorative border) and open (two blank
  cream pages with soft page curls and a ribbon bookmark).
- **PR13 · The overstuffed suitcase:** A huge old brown leather suitcase bursting at the seams, the lid
  bulging, straps straining, clothes and papers poking out, covered in round and rectangular travel
  stickers that are all blank coloured shapes.
- **PR14 · Roman things:** Three separate objects with space between: a golden-green laurel wreath, a Roman
  army standard (a pole with a plain red square cloth banner and a plain bronze top, no emblem), and a
  rolled papyrus scroll.
- **PR15 · The rotting apple:** One big apple cut down the middle, shown front on: the left half fresh,
  shiny and red; the right half brown, wrinkled and rotting, with a little cartoon worm poking out and a few
  flies.
- **PR16 · Broke:** Three separate objects with space between: an empty dented oil barrel tipped on its
  side with one drip coming out, an open empty brown leather wallet with a little moth flying out, and a
  dry tumbleweed.
- **PR17 · Uncle Sam's lemonade:** A tall glass of lemonade with ice, a lemon slice and a striped straw,
  and next to it a folded newspaper (blank columns).
- **PR18 · Flagpole:** A tall wooden flagpole with a brass ball on top and a plain grey cloth flag with
  NOTHING on it, waving.
- **PR19 · Teacup:** A white china teacup and saucer with a thin blue rim, steam rising.

## 8. Shot list (times on the 1.10x VO)

Every line gets a literal picture. About 32 shots in 104 s: a new picture every 3.2 s, faster than the
reference's 3.7 s because ours is longer.

| Time | VO | Picture | Assets |
|---|---|---|---|
| 0.0 | Three decisions stopped Germany from ruling the world map. | Frame 0, the payoff picture: the Dictator on top of the giant globe, Europe grey, planting a grey flag, triumphant. On "three decisions", the camera drops to the decision panel in front of the globe, three levers DOWN | C01 pose 4, PR01, PR18, PR02, BG01 |
| 3.5 | And if you flip them, even India's freedom story changes. | A big hand flips all three levers UP (clunk, clunk, clunk), the lamp turns red; snap to the storybook on the desk, its saffron cover flipping open, pages flapping | PR02, PR12, BG16 |
| 7.5 | What if Germany won World War II? What would our world map look like today? | The globe spins fast, stops on Europe, all grey; slow push. Title words in red | PR01, BG16 |
| 12.1 | To answer the what, we first have to answer the how. | Two folders on the desk, one stamped WHAT, one HOW; a hand slides WHAT aside and opens HOW | PR03, BG02 |
| 15.4 | Hitler made three massive blunders. | The Dictator at his war-room desk, fingers steepled, smug; he stamps BLUNDER on three folders, bang bang bang | C01 poses 1 and 2, PR03, BG02 |
| 18.0 | First, the attack on the Soviet Union started in summer but dragged into winter. | Fritz in the sunflowers with sunglasses and an ice cream; the calendar flips JUNE to DECEMBER; snow dumps on him, he freezes into frosted Fritz | C02 summer and winter, PR04, BG03, BG04 |
| 22.8 | Second, at Dunkirk, he let the British army escape. | A grey tank brakes at a STOP sign on the beach; Tommy waves cheerfully from a little fishing boat as the boats sail away | PR05, PR09, PR06, C03, BG05 |
| 26.1 | Third, after Pearl Harbor, he declared war on America. | Smoke far away over the harbour; the Dictator unrolls the declaration and slaps it onto Uncle Sam's chest; Uncle Sam slowly rolls up his sleeves | BG06, C01, PR10, C05 pose 3 |
| 29.9 | Now flip all three. | Back to the panel: the levers slam DOWN again, sparks, everything rewinds VHS-style | PR02 |
| 31.5 | Germany stops the Soviet Union in the summer itself. | Summer field: Ivan raises a white cloth before the ice cream has even melted; Fritz looks at his watch | C06 surrender pose, C02 summer, BG03 |
| 35.1 | At Dunkirk, the British army gets trapped | The lobster trap drops over Tommy on the beach, thunk; he peeks out | PR08, C03, BG05 |
| 37.0 | and America stays out of the war. | Uncle Sam in his armchair, feet up, lemonade, newspaper | C05 pose 1, PR17, BG07 |
| 39.6 | Because at the start, America didn't want to join the war at all. | Close on Uncle Sam: arms crossed, firm head shake, eyes closed | C05 pose 2, BG07 |
| 42.8 | Ireland was neutral | The Irish farmer on his wall, sipping tea, totally unbothered as a plane buzzes past | C07 pose, PR19, BG09 |
| 44.5 | and crossing the English Channel in front of the Royal Navy was still the biggest wall. | Battleships line up across the Channel like a wall, the Captain on the front one with binoculars, proud | PR07, C04, BG08 |
| 49.0 | But with the British army trapped at Dunkirk, the Royal Navy couldn't hold the Channel forever. | The Captain sweating, the wall of ships pushed back as Tommy rattles in his trap | C04 worried, C03, PR08, BG08 |
| 53.0 | Now look at the map. Pan the camera from Europe to Asia. | The map table from above; on "Pan the camera" the Cameraman runs in and pushes the camera dolly, and our view slides east across the map | BG10, C14 pose 1, PR11, map in code |
| 56.1 | The German Reich spreads from France all the way to the Soviet Union. | Grey fills the map from France to the east, region by region on the beat; little toy tanks rolling | BG10, PR05 small, map in code |
| 60.5 | And what about our India? If Britain had fallen, | The view slides on to India (official boundary), a slow push; John Bull topples backwards like a domino | map in code, C10 pose |
| 63.2 | India's independence story would have changed too. | The storybook opens on India; its pages flip by themselves | PR12, map in code |
| 65.9 | Bose's Azad Hind Fauj and the fight against Britain, everything would have been different. | Netaji on the camp stage, saluting; INA soldiers salute back; the Azad Hind flag (in code) rises. Respectful, no gag | C08 poses 1 and 2, C09a, C09b, BG11 |
| 70.6 | But now, pull the camera back. Spin the globe. | The Cameraman hauls the camera back; then he swipes the big globe into a spin | C14 poses 2 and 3, PR11, PR01, BG16 |
| 73.8 | Holding such a huge empire is not easy. | The Dictator sits on the overstuffed suitcase trying to shut it; it bursts and he flies off | C01 pose 3, PR13, plain BG |
| 75.9 | Remember the Roman Empire? | The candle-lit study; the Roman Emperor rises up from the parchment, laurel and all | C11, BG12 |
| 77.9 | In 117 AD, it was just as big. | The Roman Empire at its biggest on the parchment (in code), "117 AD" | BG12, map in code |
| 80.0 | One flag, different people, different languages. | The Emperor plants one standard; the four peoples crowd round arguing, speech bubbles in four different scripts | PR14, C11, C12a to d, BG13 |
| 83.1 | It became too hard to hold, and it split into East and West. | The parchment tears down the middle, rip; the two halves slide apart | BG12, map in code |
| 87.4 | In the best case, the same thing happens to Germany. | Back to the map table; the grey Europe | BG10, map in code |
| 90.3 | One Eastern Reich, one Western Reich. | The grey splits in two colours; the Dictator twins appear back to back, one in each colour | C01 twins, map in code |
| 92.6 | One moves forward, one rots from inside. | One twin marches forward; the other holds the rotting apple, a worm pops out, flies buzz | C01 twins, PR15 |
| 95.4 | Resistance, freedom movements, and a shortage of oil and money. | The resistance fighter in the night street; then the dry oil field: an empty barrel drips once, a moth flies out of an empty wallet, a tumbleweed rolls through | C13, BG14, BG15, PR16 |
| 99.0 | The empire breaks apart. | The grey Europe on the map cracks like glass and shatters | BG10, map in code |
| 100.5 | And in the end, Germany is right back where it started. | The globe on the desk again, only Germany grey; the Dictator, slumped, sits back down at the same desk with the same three folders; the levers click back DOWN, which is frame 0's set, so the Short loops | C01 pose 5, PR01, PR02, PR03, BG16 |

## 9. Generation order

1. C01 (front master, then the views pack and the six poses): he's in the most shots, so his build sets
   the template for everyone
2. PR01, PR02, BG16, BG01, BG02: the opening and the loop
3. C02, C03, C05, PR05, PR06, PR08, PR09, PR10, PR04, BG03, BG04, BG05, BG06, BG07: the three blunders
   and the flip
4. C04, C06, C07, C14, PR07, PR11, PR17, PR19, BG08, BG09, BG10: the middle
5. C08, C09a, C09b, C10, PR12, BG11: India
6. C11, C12a to d, C13, PR13 to PR16, PR18, BG12 to BG15: Rome and the ending

Send each batch when it's done so the builds can start while the rest are generated.
