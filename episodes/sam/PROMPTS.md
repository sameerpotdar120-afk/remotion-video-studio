# The Man Who Sold the Shovels: LAYERED GPT prompt pack (mixed style)

**About 90 s** on your ElevenLabs VO, 9:16, **4K at 24 fps** for the final (1080p previews first).

**The style is exactly the v3 trial:**
- **STORY:** one continuous camera through our sets, with googly-eye cut-outs.
- **3D:** inside views.
- **DESK:** MM props with Anton titles, and the notebook overlay on every frame.

I time every move to your VO's word timings once it arrives.

## Already made (reused, don't regenerate)
- **From the trial (47):**
  - character sheets CS1–CS3;
  - backgrounds BG01–BG05 and the shop front SF01;
  - poses SM01–SM07, MN01–MN04, TF01–TF06, CT01–CT03;
  - props PR01–PR10;
  - FX01–FX05;
  - the ground cross-section UG01–UG03.
- **From our CO pack:** the desks MM01 (mustard) and MM02 (walnut).

**New images needed: 58**

| Group | Codes | Images |
|---|---|---|
| Character sheet: old Sam | CS4 | 1 |
| Backgrounds | BG06–BG13 | 8 |
| Sam poses | SM08–SM20 | 13 |
| Old Sam | OS01–OS02 | 2 |
| Hank | MN05–MN10 | 6 |
| Townsfolk running and reacting | TF07–TF14 | 8 |
| Crowds | CR01–CR04 | 4 |
| Biscuit | CT04–CT05 | 2 |
| Props | PR11–PR22 | 12 |
| Inside views (3D) | IV01–IV02 | 2 |

## FACE RULES (perfect eyes and mouth tracking + character consistency)
1. **Attach the character sheet to EVERY character prompt:**
   - CS1 for Sam, CS3 for Hank and Biscuit, CS2 for the townsfolk, CS4 for old Sam.
   - For "edit" poses, also attach the pose being edited.
2. **Face toward the camera:** front or three-quarter view. No full side profiles, no backs, no faces turned away.
3. **Eyes fully open and visible:** no squinting, no closed eyes, no sunglasses, no hat brim over the eyes, nothing in front of the face.
4. **Mouth closed and visible:** hands, fingers, beards or props must not cover the mouth. The only exception is the "shh" pose MN06, which is written in.
5. **Faces big:** keep the whole figure large in the frame, so each face is at least about a tenth of the image height.
6. **Same clothes, same hair, same face in every pose.**
   - Sam: brown bowler, blond mutton-chops, mustard-brown checked waistcoat, rolled white sleeves with red garters, canvas apron.
   - Hank: battered hat, black beard, blue flannel, braces.
   - Elias: stovepipe hat and black coat.
   - Mrs Pike: lilac bonnet and dress.
   - Old Gus: white beard and squashed hat.
   - Benny: flat cap and striped shirt.
   - Biscuit: a fat ginger tabby.
7. **Largest native size, no upscaling.** Cut-outs on a transparent background; a plain light grey is fine if GPT refuses.

---

## Copy blocks

### STYLE LOCK (paste once at the start of the GPT chat)
```
For every image in this chat: a real cinematic film still look, shot on an ARRI Alexa with a 35mm or 50mm prime lens,
Kodak Vision3 film emulation, natural film grain, rich warm colour. Natural skin with real pores and imperfections,
real fabric weave, sun-bleached weathered wood, dry dust. Historically grounded California gold rush, 1848:
wooden false-front buildings, adobe forts, boardwalks, dirt streets, 1840s clothing. NOT a video game render,
NOT CGI, NOT plastic or waxy skin, NOT over-sharpened, NOT HDR, NOT upscaled. NO text, NO letters, NO signs with
writing, NO watermarks, NO logos, NO borders, NO cartoon eyes or drawn faces. Faces turned toward the camera,
clearly visible, eyes wide open, mouths closed and uncovered. Keep every character identical to the attached
character sheets.
```

### CUT-OUT HEADER (start of every SM / OS / MN / TF / CR / CT / PR prompt)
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

## Part 1: Character sheet (make first)

**CS4 OLD SAM, 1889** (attach CS1 and edit from it)
```
Character turnaround sheet on plain light grey, the same man as CS1 but forty years older, aged 70: the same face
shape and nose, now thin and tired, white thinning hair and long white mutton-chop sideburns, the same brown bowler
hat but battered and faded, the same checked waistcoat but worn, patched and too big for him, a frayed white shirt,
no apron. Front, three-quarter, side and back full body, plus a chest-up close-up. Eyes open, mouth closed.
```

## Part 2: Backgrounds (STYLE LOCK + mood; NO people, NO animals)

| Code | Size | Prompt |
|---|---|---|
| BG06 | **LANDSCAPE** 1536x1024 | `M2 + L-STREET. A big adobe-walled frontier fort in the California hills, 1848, seen from inside its dusty courtyard: thick whitewashed adobe walls, a wooden gate, a lookout tower, and against the left wall a small wooden general store with an open doorway and a porch. Dry golden hills beyond the walls. Nobody in it.` |
| BG07 | **LANDSCAPE** 1536x1024 | `M2 + L-STREET. A wooden water-powered sawmill beside a fast clear mountain river in the pine-covered Sierra foothills, 1848: timber frame, a wooden water channel, piles of logs, river stones in front. Nobody in it.` |
| BG08 | portrait 1024x1536 | `L-STREET. Looking straight down into shallow, crystal-clear river water over smooth wet pebbles and sand, sunlight ripples on the riverbed, one tiny bright glint of a gold flake among the pebbles in the centre.` |
| BG09 | **LANDSCAPE** 1536x1024 | `M2 + L-STREET. A muddy waterfront street in San Francisco, 1848: rough wooden buildings and canvas tents, boardwalks, barrels and crates, and at the end of the street a harbour full of tall wooden sailing ships' masts. Nobody in it.` |
| BG10 | **LANDSCAPE** 1536x1024 | edit **BG09** → `same street at dusk, L-DUSK: long orange light, every door left open, a dropped hat and a broom lying in the mud, completely deserted and quiet.` |
| BG11 | **LANDSCAPE** 1536x1024 | `L-STREET. San Francisco harbour in 1848, seen from the wooden wharf: dozens of tall sailing ships crowded together and abandoned, sails furled, ropes hanging, nobody aboard, gulls, hills beyond.` |
| BG12 | **LANDSCAPE** 1536x1024 | edit **BG01** → `the same store years later, abandoned: empty dusty shelves, cobwebs, one broken lantern, a few scattered coins on the counter, grey cold evening light through dirty windows.` |
| BG13 | **LANDSCAPE** 1536x1024 | edit **BG06** → `the same fort courtyard, but a long busy line of footprints and wagon ruts in the dust leading to the store's door, crates and sacks piled on its porch.` |

## Part 3: Sam, 13 poses (CUT-OUT HEADER + CS1)

| Code | Pose · light |
|---|---|
| SM08 | `full body, standing in a street, holding a small corked glass bottle of gold dust high above his head in his right hand, left fist pumped, triumphant, eyebrows up · L-STREET` |
| SM09 | `full body, striding forward toward the camera (walk frame 1: left foot forward), holding the gold-dust bottle in front of his chest, confident grin · L-STREET` |
| SM10 | edit SM09 → `walk frame 2: feet passing, body slightly higher` |
| SM11 | edit SM09 → `walk frame 3: right foot forward` |
| SM12 | edit SM09 → `walk frame 4: feet passing, body slightly higher` |
| SM13 | `waist-up behind a counter (no counter), rubbing his hands together greedily, big satisfied grin · L-SHOP` |
| SM14 | `waist-up, leaning both forearms on an invisible counter, bowler tipped back, very pleased with himself, chin up · L-SHOP` |
| SM15 | `waist-up, holding a small brass hand scale and peering at it closely, eyebrows raised in surprise, eyes wide · L-SHOP` |
| SM16 | `waist-up, holding out an open palm with a little pinch of gold dust in it, looking at it in amazement · L-SHOP` |
| SM17 | `waist-up, signing a document with a quill pen, smug, not looking at what he signs · L-SHOP` |
| SM18 | `waist-up, both arms spread wide in a welcoming showman gesture, big grin · L-SHOP` |
| SM19 | `full body, standing in a doorway pose (no door), hands on hips, watching people run past, sly grin · L-STREET` |
| SM20 | `extreme close-up of his face and bowler hat filling the frame, sly knowing grin, eyes looking straight at camera · L-DUSK` |

## Part 4: Old Sam, 2 poses (CUT-OUT HEADER + CS4, L-DUSK)

| Code | Pose |
|---|---|
| OS01 | `sitting on a wooden crate (include the crate), shoulders slumped, holding one single coin in his open palm and looking at it, tired eyes open` |
| OS02 | edit OS01 → `same, but looking up at the camera with a small sad smile` |

## Part 5: Hank, 6 poses (CUT-OUT HEADER + CS3)

| Code | Pose · light |
|---|---|
| MN05 | `crouching at a river's edge (no river), holding up a small gold nugget between finger and thumb at eye level, staring at it with wide eyes · L-STREET` |
| MN06 | `standing, waist-up, holding the gold nugget close to his chest with one hand and pressing the index finger of the other hand to his lips ("shh"), eyes wide, glancing sideways · L-STREET` |
| MN07 | `full body, running toward the left (run frame 1), a gold pan in one hand and a pickaxe over his shoulder, face toward camera, excited · L-STREET` |
| MN08 | edit MN07 → `run frame 2: the other leg forward, body slightly lower` |
| MN09 | `waist-up, at a counter (no counter), holding out a pinch of gold dust between finger and thumb to pay, friendly · L-SHOP` |
| MN10 | `full body, standing in a queue, holding a sack of flour on his shoulder, waiting impatiently, tapping a foot · L-STREET` |

## Part 6: Townsfolk, 8 poses (CUT-OUT HEADER + CS2, L-STREET)

| Code | Pose |
|---|---|
| TF07 | `ELIAS running toward the left (run frame 1), one hand holding his stovepipe hat on his head, coat tails flying, face toward camera, excited` |
| TF08 | edit TF07 → `run frame 2: the other leg forward` |
| TF09 | `MRS. PIKE running toward the left (run frame 1), lifting her skirt with one hand, basket swinging in the other, face toward camera, determined` |
| TF10 | edit TF09 → `run frame 2: the other leg forward` |
| TF11 | `OLD GUS hobbling fast toward the left with a walking stick (frame 1), beard flying, face toward camera, eager` |
| TF12 | edit TF11 → `frame 2: the stick planted, the other foot forward` |
| TF13 | `BENNY dropping his broom in surprise (the broom falling beside him), turning to run left, mouth closed, eyes wide` |
| TF14 | `ELIAS, MRS. PIKE and OLD GUS standing close together, all three laughing with closed-mouth grins and pointing at someone off to the left, mocking` |

## Part 7: Crowds (CUT-OUT HEADER, L-STREET; generic 1848 people, varied, NOT our main characters)

| Code | Prompt |
|---|---|
| CR01 | `A long queue of about eight 1848 gold-rush men seen from the side, standing in a line toward the left, holding sacks and money pouches, impatient, faces three-quarter toward camera` |
| CR02 | `A group of five 1848 sailors in striped shirts and caps running toward the left, excited, faces toward camera` |
| CR03 | `A group of four 1848 US soldiers in blue uniforms running toward the left, dropping their rifles, faces toward camera` |
| CR04 | `A group of six 1848 townspeople (shopkeepers in aprons, a baker, a man in a suit) running toward the left, excited, faces toward camera` |

## Part 8: Biscuit (CUT-OUT HEADER + CS3)

| Code | Prompt · light |
|---|---|
| CT04 | `sitting alone, head low, looking down sadly, tail curled, front view · L-DUSK` |
| CT05 | `standing on hind legs, batting a front paw at something floating in the air above, eyes wide, playful · L-SHOP` |

## Part 9: Props (CUT-OUT HEADER, light named)

| Code | Prompt |
|---|---|
| PR11 | `A full cloth sack of flour tied at the top, slightly dusty, front view · L-DESK` |
| PR12 | `A small round corked glass bottle full of glittering gold dust, front view, catching light (the hero prop) · L-DESK` |
| PR13 | `One small raw gold nugget, lumpy and shiny, macro · L-DESK` |
| PR14 | `One single shiny gold ingot bar, three-quarter view · L-DESK` |
| PR15 | `A neat stacked pyramid of ten shiny gold ingot bars, front three-quarter view · L-DESK` |
| PR16 | `A blank wooden shop sign board hanging on two short ropes, no writing · L-STREET` |
| PR17 | `A simple gold wedding ring, three-quarter view · L-DESK` |
| PR18 | `A rolled-up old paper contract tied with a ribbon and a red wax seal, slightly unrolled · L-DESK` |
| PR19 | `A small handmade wooden model of a fancy 1860s spa hotel with a porch and a little tower, like a miniature · L-DESK` |
| PR20 | `One single old gold coin, seen at an angle · L-DESK` |
| PR21 | `A small brass hand-held balance scale with two little pans, front view · L-DESK` |
| PR22 | `A gold pan with a few bright gold flakes in a little water at the bottom, seen from above · L-DESK` |

## Part 10: Inside views (STYLE X, portrait 1024x1536, no cut-out header)

| Code | Prompt |
|---|---|
| IV01 | `Inside a corked glass bottle: macro view of glittering gold dust swirling and floating in warm light, curved glass edges blurred at the frame sides, sparkles, dreamy depth.` |
| IV02 | `Macro under the water of a clear river: smooth pebbles and sand on the riverbed, sun rays and light ripples through the water, one bright gold flake resting in the centre and catching the light.` |

---

## The take, beat by beat (exact times come from your VO)

| # | VO (short) | Layer · camera · what moves |
|---|---|---|
| 1 | "You've heard of the gold rush…" | **STORY:** ECU on Sam's grin (SM05) → pull back to the counter (SM01, BG01), Biscuit asleep |
| 2 | "Meet Sam… a fort in the hills" | **STORY:** pull back out through the store door (SF01) into the fort courtyard (BG06), then crane up over the wall to the hills |
| 3 | "January 1848, a sawmill… something shiny" | **DESK:** the brass date plate drops (24 \| JANUARY \| 1848). **STORY:** pan across to the sawmill by the river (BG07). **3D:** dive into the water (BG08 → IV02) onto the glinting flake |
| 4 | "Gold. Real gold. Keep it quiet." | **STORY:** Hank crouches with the nugget (MN05) → "shh" (MN06) |
| 5 | "paying for flour with pinches of dust" | **STORY:** back in the store: Hank pays with a pinch of dust (MN09), flour sack (PR11). Sam weighs it on the scale (SM15) → stares at the dust in his palm (SM16) |
| 6 | "buys every shovel, pick and pan" | **STORY:** shovels (PR06), picks (PR07) and pans (PR02/PR03) rain onto the counter; Sam rubs his hands (SM13) |
| 7 | "town thinks he's lost his mind" | **STORY:** whip-pan to the townsfolk laughing (TF14) → Elias twirls a finger (TF02). **DESK:** the ledger SOLD column reads 0, and a cobweb creeps over it |
| 8 | "Then in May… 'Gold from the American River!'" | **STORY:** San Francisco street (BG09): Sam strides in (SM09–SM12), then raises the bottle (SM08); a sun glint. **3D:** push into the bottle (IV01) |
| 9 | "the town is almost empty" | **STORY:** a long pan along the street as everyone runs left: crowds CR04, CR02 and CR03, then Elias (TF07/TF08), Mrs Pike (TF09/TF10), Old Gus (TF11/TF12) and Benny dropping his broom (TF13); the harbour of abandoned ships (BG11) |
| 10 | "every one of them needs a pan" | **STORY:** a queue at Sam's store (BG13 + CR01 + MN10). Sam welcomes them (SM18). **DESK:** a pan drops (PR22) |
| 11 | "20 cents… 15 dollars… 75 times" | **DESK:** a price tag (PR08) flips 20¢ → $15; the flip counter rolls to × 75 |
| 12 | "California's first millionaire" | **STORY:** Sam leaning on the counter, pleased (SM14), with the gold bars (PR15). **DESK:** source card |
| 13 | "here's the part nobody tells you" | **STORY:** slow push into Sam's grin (SM20); the light cools |
| 14 | "a resort town, bad deals, a costly divorce" | **DESK:** the resort model (PR19), contract (PR18) and ring (PR17) drop, each knocking a gold bar (PR14) off the stack. Sam signs without looking (SM17) |
| 15 | "1889… nearly broke… funeral" | **STORY:** the abandoned store (BG12): old Sam on a crate with one coin (OS01 → OS02); Biscuit alone and sad (CT04). **DESK:** the ledger rolls to 0; one coin (PR20) spins and falls flat |
| 16 | "The miners chased the gold…" | **STORY:** pull back out of the empty store to the deserted street at dusk (BG10); one shovel leaning by the door |
| 17 | "Follow for more…" | **STORY:** hold on the dusk street. **Title:** FOLLOW FOR MORE / HISTORY |

## What to send
1. **The images:** all **58 new images** (CS4, BG06–BG13, SM08–SM20, OS01–OS02, MN05–MN10, TF07–TF14, CR01–CR04, CT04–CT05, PR11–PR22, IV01–IV02) in one Drive folder, at native size.
2. **The VO:** the ElevenLabs MP3/WAV (see `ELEVENLABS.md`).
