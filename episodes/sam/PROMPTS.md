# The Man Who Sold the Shovels (script v2): LAYERED GPT prompt pack (mixed style)

**About 105 s** on your ElevenLabs VO, 9:16, **4K at 24 fps** for the final (1080p previews first).

**The style is exactly the v3 trial:**
- **STORY:** one continuous camera with googly-eye cut-outs.
- **3D:** inside views.
- **DESK:** MM props with Anton titles, and the notebook overlay on every frame.

I time every move to your VO's word timings.

**Cast:**
- The shopkeeper ("he") is our existing hero.
- The townsfolk are our existing four.
- New: **the neighbour**, a loud barber from the shop across the street.
- No names appear in the VO.

## Already made (reused, don't regenerate): 50 images
- **From the trial:**
  - character sheets CS1–CS3;
  - backgrounds BG01–BG05 and the shop front SF01;
  - poses SM01–SM07, MN01–MN04, TF01–TF06, CT01–CT03;
  - props PR01–PR10;
  - FX01–FX05;
  - the ground cross-section UG01–UG03.
- **From our CO pack:** the desks MM01 and MM02.

**New images needed: 43**

## FACE RULES (perfect eye and mouth tracking + character consistency)
1. **Attach the character sheet to EVERY character prompt:**
   - CS1 for him, CS2 for the townsfolk, CS3 for Hank, CS5 for the neighbour.
   - For "edit" poses, also attach the pose being edited.
2. **Face toward the camera:** front or three-quarter view. No side profiles, no backs.
3. **Eyes fully open and visible:** nothing covering them (no hat brim, no hands, no squint).
4. **Mouth closed and uncovered:** no hand, prop or beard over the mouth.
5. **Faces big:** at least about a tenth of the image height.
6. **The same face, hair and clothes in every pose.**
7. **Largest native size, no upscaling.** Cut-outs on a transparent background; a plain light grey is fine if GPT refuses.

---

## Copy blocks

### STYLE LOCK (paste once at the start of the GPT chat)
```
For every image in this chat: a real cinematic film still look, shot on an ARRI Alexa with a 35mm or 50mm prime lens,
Kodak Vision3 film emulation, natural film grain, rich warm colour. Natural skin with real pores and imperfections,
real fabric weave, sun-bleached weathered wood, dry dust. Historically grounded California gold rush, 1848:
wooden false-front buildings, boardwalks, dirt streets, rivers in pine-covered hills, 1840s clothing. NOT a video
game render, NOT CGI, NOT plastic or waxy skin, NOT over-sharpened, NOT HDR, NOT upscaled. NO text, NO letters,
NO signs with writing, NO watermarks, NO logos, NO borders, NO cartoon eyes or drawn faces. Faces turned toward the
camera, clearly visible, eyes wide open, mouths closed and uncovered. Keep every character identical to the
attached character sheets.
```

### CUT-OUT HEADER (start of every cut-out prompt)
```
Isolated cut-out on a fully transparent background (PNG with alpha channel). No scenery, no ground, no floor shadow,
no background colour. The whole subject inside the frame with a small margin, nothing cropped, clean sharp edges,
every hair and fabric edge visible. Exactly the character from the attached sheet. Face toward the camera, eyes
wide open, mouth closed and not covered by anything.
```

### STYLE X: inside views (3D, no cut-out header)
```
High-end 3D render in the style of a viral science explainer: macro detail, glossy-real materials, soft volumetric
light, gentle depth haze, shallow depth of field with creamy bokeh, cinematic, beautifully lit. NOT a diagram,
NOT cartoon. NO text, NO labels, NO watermarks.
```

### LIGHTING (paste the one named)
- **L-SHOP:** `warm late-morning sunlight streaming through a shop window from the right, golden dusty light beams, soft warm shadows on the left, warm wood bounce`
- **L-STREET:** `bright dry midday California sun from the upper left, hard warm light, short crisp shadows to the right, warm dust haze`
- **L-DUSK:** `low orange dusk sun from behind on the right, long warm rim light, cool blue shadows, quiet mood`
- **L-DESK:** `soft warm studio top light, as if the object sits on a table, gentle soft shadow side, rich colour`

---

## Part 1: New character sheet (make first)

**CS5 THE NEIGHBOUR (the town barber, our own design)**
```
Character turnaround sheet on plain light grey, the same man 4 times full body (front, three-quarter, side, back) plus
a chest-up close-up. THE NEIGHBOUR: the town barber, aged 45, short and very round, completely bald shiny head, a huge
black waxed handlebar moustache curled at the tips, rosy cheeks, bushy black eyebrows, a white collarless shirt with
sleeves rolled up, a red-and-white striped barber's apron, black trousers, a pair of scissors in the apron pocket.
A loud, cheeky face. Eyes open, mouth closed.
```

## Part 2: Backgrounds (STYLE LOCK + mood; NO people)

| Code | Size | Prompt |
|---|---|---|
| BG06 | **LANDSCAPE** 1536x1024 | `L-STREET. A small rough wooden trading post up a river in the pine-covered Sierra foothills, 1848: a log-and-plank store with a porch, barrels and sacks outside, a dirt trail running past it toward the river, the river sparkling below. Nobody in it.` |
| BG07 | **LANDSCAPE** 1536x1024 | `L-STREET. A gravel riverbank on a fast clear mountain river in the pine-covered foothills, 1848: wet gravel bars, rocks, shallow rapids, sunlit. Nobody in it.` |
| BG08 | **LANDSCAPE** 1536x1024 | edit **BG02** → `the same street at dusk, L-DUSK: completely deserted, doors left open, a dropped hat and a broom lying in the dust, long orange light, very quiet.` |

## Part 3: Him (the shopkeeper), 8 poses (CUT-OUT HEADER + CS1)

| Code | Pose · light |
|---|---|
| SM08 | `full body, standing in a street, holding a small corked glass bottle of gold dust high above his head in his right hand, left fist pumped, triumphant, eyebrows up · L-STREET` |
| SM09 | `full body, striding toward the camera (walk frame 1: left foot forward), one hand on the bottle in his waistcoat pocket, confident grin · L-STREET` |
| SM10 | edit SM09 → `walk frame 2: feet passing, body slightly higher` |
| SM11 | edit SM09 → `walk frame 3: right foot forward` |
| SM12 | edit SM09 → `walk frame 4: feet passing, body slightly higher` |
| SM13 | `waist-up behind a counter (no counter), gently patting the small leather pocket on his waistcoat with one hand, calm knowing smile · L-SHOP` |
| SM14 | `waist-up, leaning both forearms on an invisible counter, bowler tipped back, very pleased with himself, chin up · L-SHOP` |
| SM15 | `waist-up, both arms spread wide in a welcoming showman gesture, big grin · L-SHOP` |

## Part 4: His hands, close-ups (CUT-OUT HEADER + CS1, L-STREET)

| Code | Prompt |
|---|---|
| HN01 | `Extreme close-up of his right hand (rolled white sleeve, red garter at the edge) holding up a small corked glass bottle full of glittering gold dust` |
| HN02 | edit HN01 → `the cork pulled out and held between two fingers, the bottle tipped, a thin stream of gold dust pouring down out of it` |
| HN03 | `Extreme close-up of his open left palm, cupped, holding a small glittering heap of gold dust, rolled white sleeve at the edge` |

## Part 5: The neighbour, 5 poses (CUT-OUT HEADER + CS5, L-STREET)

| Code | Pose |
|---|---|
| NB01 | `full body, standing on a boardwalk (no boardwalk), laughing hard with his head thrown back and his eyes still open, one hand on his round belly, mouth closed in a huge grin` |
| NB02 | edit NB01 → `same, but bent forward pointing to the left and laughing, slapping his knee` |
| NB03 | `full body, his huge grin freezing into a shocked stare, eyes wide, looking to the left, scissors in hand` |
| NB04 | `full body, running toward the left (run frame 1), apron flapping, holding a gold pan, face toward camera, desperate` |
| NB05 | edit NB04 → `run frame 2: the other leg forward` |

## Part 6: Hank and the townsfolk, 10 poses (CUT-OUT HEADER + their sheet, L-STREET unless written)

| Code | Pose |
|---|---|
| MN07 | `HANK, full body, running toward the left (run frame 1), a gold pan in one hand, a pickaxe over his shoulder, face toward camera, excited` (CS3) |
| MN08 | edit MN07 → `run frame 2: the other leg forward` |
| MN09 | `HANK, waist-up at a counter (no counter), holding out a pinch of gold dust between finger and thumb to pay, friendly · L-SHOP` (CS3) |
| TF07 | `ELIAS, full body, grabbing his stovepipe hat and starting to sprint toward the left (run frame 1), coat tails flying, face toward camera` (CS2) |
| TF08 | edit TF07 → `run frame 2: the other leg forward` |
| TF09 | `MRS. PIKE, full body, running toward the left lifting her skirt, basket swinging, face toward camera, determined` (CS2) |
| TF10 | `OLD GUS, full body, hobbling fast toward the left with a walking stick, beard flying, face toward camera, eager` (CS2) |
| TF11 | `BENNY, full body, dropping his broom in surprise (the broom falling beside him), turning to run left, eyes wide` (CS2) |
| TF12 | `ELIAS, MRS. PIKE and OLD GUS standing together, all three laughing with closed-mouth grins and pointing to the left, mocking` (CS2) |
| TF13 | edit TF12 → `all three now staring to the left, open-eyed, shocked, grins gone` (CS2) |

## Part 7: Extras (CUT-OUT HEADER, L-STREET; generic 1848 people, NOT our main characters)

| Code | Prompt |
|---|---|
| CR01 | `A long queue of about eight 1848 men seen from the side, standing in a line toward the left, holding money pouches and sacks, impatient, faces three-quarter toward camera` |
| CR02 | `A group of six 1848 townspeople (shopkeepers in aprons, a baker, sailors in striped shirts, a man in a suit) running toward the left, excited, faces toward camera` |
| MD01 | `An 1848 gold miner kneeling on wet gravel, scraping at the stones with a big kitchen spoon, a tin cup beside him, face toward camera, eager` |
| MD02 | `An 1848 gold miner crouching, prying a gold nugget out of a rock crack with a knife, face toward camera, excited` |
| RD01 | `A dusty rider on a brown horse galloping toward the right (gallop frame 1), the rider holding up a folded letter, face toward camera` |
| RD02 | edit RD01 → `gallop frame 2: the horse's legs gathered under it` |

## Part 8: Props, FX and inside views

| Code | Prompt |
|---|---|
| PR12 | CUT-OUT HEADER + `A small round corked glass bottle full of glittering gold dust, front view, catching the light · L-DESK` |
| PR15 | CUT-OUT HEADER + `A neat stacked pyramid of ten shiny gold ingot bars, front three-quarter view · L-DESK` |
| PR21 | CUT-OUT HEADER + `A small brass hand-held balance scale with two little pans, front view · L-DESK` |
| PR23 | CUT-OUT HEADER + `An old 1848 newspaper page, yellowed, folded once, with columns of tiny unreadable grey print and NO readable words or headline, flat front view · L-DESK` |
| FX06 | CUT-OUT HEADER + `A glittering stream and small cloud of falling gold dust, sparkling, semi-transparent edges · L-DESK` |
| IV01 | STYLE X, portrait 1024x1536: `Inside a corked glass bottle: macro view of glittering gold dust swirling and floating in warm light, curved glass edges blurred at the frame sides, sparkles, dreamy depth.` |
| IV02 | STYLE X, portrait 1024x1536: `A vertical cross-section of a riverbed: clear water at the top, below it wet gravel and pebbles, and gold flakes and small nuggets caught in the gravel near the bottom, glinting in light rays.` |

---

## The take, beat by beat (exact times come from your VO)

| # | VO (short) | Layer · camera · what moves |
|---|---|---|
| 1 | "You'd never fill a store with shovels…" | **STORY:** ECU on his grin (SM05) → pull back to the counter (SM01, BG01); shovels (PR06) rain onto it; Biscuit asleep |
| 2 | "stacked with pans and pickaxes… not one sells" | **STORY:** push into the window display (WindowWorld). **DESK:** pans and pickaxes drop, then the ledger with SOLD 0 and a cobweb |
| 3 | "thinks he's lost it… pats a little bottle" | **STORY:** whip-pan to the townsfolk (TF02 twirl, TF03 gossip) → back to him patting his pocket (SM13) |
| 4 | "Up the river… paying with yellow dust" | **STORY:** travel up the river to his other store (BG06); Hank pays with a pinch (MN09). **DESK:** gold dust sprinkles onto the ledger and is weighed on the scale (PR21) |
| 5 | "walks into the street… shouts 'Gold!'" | **STORY:** street (BG02): he strides in (SM09–SM12), then lifts the bottle (SM08); a sun glint |
| 6 | "The town laughs… neighbour loudest… sunset!" | **STORY:** pan to the boardwalk (BG03): the trio laughing (TF12), the neighbour laughing (NB01 → NB02) |
| 7 | "pulls the cork… dust pours into his palm" | **STORY:** close-ups: HN01 → HN02, gold dust stream (FX06) → HN03. **3D:** push into the bottle (IV01) |
| 8 | "news on horseback, weeks late… fake… see it" | **DESK:** date plate 1848; the rider gallops across (RD01/RD02); old newspapers (PR23) drop and get red crosses; push into the glittering palm (HN03) |
| 9 | "Up the river… knives and spoons… store on the trail" | **3D:** dive into the riverbed (IV02). **STORY:** the riverbank (BG07) with miners (MD01, MD02), then crane over the trail to his trading post (BG06) |
| 10 | "One man grabs his hat… ten more… the neighbour" | **STORY:** the neighbour freezes (NB03, TF13). Elias sprints (TF07/TF08), the crowd follows (CR02), then the neighbour runs with a pan (NB04/NB05) |
| 11 | "town almost empty… everyone stops at his store" | **STORY:** a long pan down the street: Mrs Pike, Old Gus and Benny run (TF09–TF11); a queue at his door (CR01, MN07/MN08); he welcomes them (SM15) |
| 12 | "twenty cents… fifteen dollars… seventy-five times" | **DESK:** a pan (PR03) with a tag (PR08) flipping 20¢ → $15; the flip counter rolls to × 75 |
| 13 | "California's first millionaire" | **STORY:** he leans on the counter, pleased (SM14), with the gold bars (PR15). **DESK:** source card |
| 14 | "Everyone went looking for gold…" | **STORY:** pull back from his grin to the deserted street at dusk (BG08); one shovel by the door |
| 15 | "Follow for more." | **Title:** FOLLOW FOR MORE |

## What to send
1. **The images:** all **43 new images** (CS5, BG06–BG08, SM08–SM15, HN01–HN03, NB01–NB05, MN07–MN09, TF07–TF13, CR01–CR02, MD01–MD02, RD01–RD02, PR12, PR15, PR21, PR23, FX06, IV01, IV02) in one Drive folder.
2. **The VO:** the ElevenLabs file.
