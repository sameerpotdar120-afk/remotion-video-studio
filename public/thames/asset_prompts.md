# Thames → Yamuna: edit plan and image prompts

Script: `public/thames/elevenlabs_script.txt` (307 words, about 1:41 after the 1.15× speed-up). **No Null** (creator, Nov 29),
**no music** (creator, Nov 26): SFX only, each one the real thing on screen.

Like the reference ("World's greatest river revival"), the story is told in full-frame cinematic scenes with a slow push and
a yellow keyword on the noun, plus simple explainers. What we add: the heartbeat line (drawn in code), matched before/after
pairs so the river really comes back to life in a wipe that runs upstream, our map for the "where", and the Yamuna.

---

## 1. How we edit it

- **Scenes:** every image below fills the 9:16 frame, with a slow push or drift (never a still), light parallax where
  the image allows, and a soft grade (no grain). A hard cut or a whip on each new sentence; a change every 1.5–2.5 s.
- **The heartbeat line (drawn in code):** a glowing heart-monitor line laid along the river. Flat on "मरी हुई" and
  "biologically dead", beating on "पर आज", "लौट आए", "धड़कन भी लौट सकती है". It comes back three times, so it ties the video.
- **The revival wipe:** each before/after pair (th01b → th01a, th02 → th16) is the same composition, so the clean water can
  run up the river as a front, in time with the heartbeat, instead of a crossfade.
- **Keywords:** yellow, glowing, on the word: THAMES, 1957 · BIOLOGICALLY DEAD, 115 मछलियाँ, 1858 · THE GREAT STINK,
  JOSEPH BAZALGETTE, CHOLERA (slashed), 69 km · 0 मछली, 30 टन O₂ / दिन, 25 km, ≈ ₹55,000 करोड़, SEALS, SEAHORSES,
  SHARKS, 1,376 km, 22 km · 2%, ≈ 80% प्रदूषण, NAJAFGARH, SHAHDARA, ₹6,800 करोड़.
- **Explainers drawn in code:** the B&W satellite map of London with the Thames, outfall pipes, Bazalgette's two sewer lines
  along both banks with flow arrows; the 69 km dead stretch (Kew → Gravesend); the super sewer drawing under the river;
  India's official boundary with the Yamuna from Yamunotri to Prayagraj, the 22 km Delhi stretch in red, the two drains.
- **Animals:** cut-outs (fish, seal, seahorse, shark) pop out of the water behind the clean front.
- **People:** Bazalgette rises out of the map (AI illustration, name box), as in our documentary style.
- **Loop:** the last frame is the frame before frame 0 (the split: Yamuna flat, Thames beating).
- **Sound (no music):** a heart monitor (flatline tone, beeps), water, a Victorian river bank, a crowd coughing, digging
  and brick, a boat engine and bubbles, a tunnel boring machine, a seal splash, Chhath bells in the distance, drain water.
  From Sonniss GDC / Freesound CC0 / Kenney CC0, listed in the upload kit.

## 2. Beat map (times are estimates until the VO is in)

| Time | VO | On screen | Assets |
|---|---|---|---|
| 0:00–0:07 | तुम यमुना को मरी हुई समझते हो? … 115 तरह की मछलियाँ हैं। | Frame 0: split, top the Yamuna under foam with a flat line, bottom the Thames beating. "मरी हुई" flatline, the Yamuna fills the frame. "1957… Thames" whip to the dead Thames, "1957 · BIOLOGICALLY DEAD". "पर आज" beep, the clean front runs upstream, fish jump, "115 मछलियाँ". | th02, th01b, th01a, th17 |
| 0:07–0:18 | London की सारी गंदगी… The Great Stink। | Victorian river bank with outfall pipes; whip into Parliament, MPs holding their noses; "1858 · THE GREAT STINK" | th03, th04 |
| 0:18–0:27 | तब engineer Joseph Bazalgette… cholera लगभग ख़त्म | B&W London map, Bazalgette rises; the two sewer lines draw along both banks, outfalls switch off; brick sewer being built; "CHOLERA" slashed | th05, th06 |
| 0:27–0:37 | पर शहर बढ़ता गया… biologically dead | the 1957 river: grey water, dead fish; map: Kew → Gravesend darkens, "69 km · 0 मछली"; the heart line flatlines again | th07 |
| 0:37–0:53 | इस बार London ने… पचपन हज़ार करोड़ | "हटाई ✕ → साफ़ की ✓"; treatment plant from the air; the oxygen boat and its bubbles, "30 टन O₂ / दिन"; the super sewer tunnel, "25 km", "≈ ₹55,000 करोड़" | th08, th09, th10 |
| 0:53–0:57 | आज Thames में seals, seahorses, और sharks | back to the alive Thames; seal, seahorse, shark pop up with pills; the line beats | th01a, th18–th20 |
| 0:57–1:10 | अब हमारी यमुना को देखो… छठ पर लोग खड़े होते हैं | map: India, the Yamuna draws from Yamunotri via Mathura and Agra to Prayagraj, "1,376 km"; Chhath at dawn, devotees in the river | th11 |
| 1:10–1:23 | पर दिल्ली में… नजफ़गढ़ और शाहदरा | map: the 22 km Delhi stretch red, "2%", "≈ 80% प्रदूषण"; the drain pouring into the river; the two drains pulse with names | th12 |
| 1:23–1:33 | मतलब बीमारी एक जगह है… यमुना में पहुँचता है | "₹6,800 करोड़" counter; a treatment plant outlet where clean water meets a black drain and turns dark | th13 |
| 1:33–1:41 | London ने अपनी नदी दो बार ज़िंदा की… मर चुकी है | the Thames beating; the Yamuna flat… one beat on "लौट सकती है": a short wipe to the imagined clean Yamuna ("कल्पना"), then back; hard cut to frame 0 | th01a, th02, th16 |

---

## 3. Image prompts (West Indies format)

**Style (in every prompt):** Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global
illumination, physically based materials, soft ray-traced shadows.
**Size:** Gemini Nano Banana Pro at 4K, or ChatGPT at its largest size. Make 2–3 of each and keep the best.
**Save as:** the file name above each prompt, into `public/thames/img/`.
Scenes are full-frame 9:16. Cut-outs are on plain white. No readable text, logos or watermarks. Bazalgette is an AI
illustration of a historical figure (tagged on screen).

**Matched pairs:** make th01a first, then make th01b by EDITING th01a (upload it and ask for the same image with only the
water and sky changed), so every building lines up. Same for th02 → th16.

---

**th01a_thames_alive.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "aerial view of the River Thames in London today, looking down the river past the Houses of Parliament and the Elizabeth Tower (Big Ben) on the left bank, Westminster Bridge crossing the river in the foreground, the river curving away into the distance; the water is clean, blue-green and sparkling, a white tour boat leaving a soft wake, a few birds over the water, green trees on the far bank",
  "camera": "drone shot from about 120 m up, three-quarter angle looking along the river, the river running from the bottom centre up into the frame",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows, crisp detail on stone and water",
  "lighting": "bright late-morning sun, clear sky with a few soft clouds",
  "avoid": ["text", "logos", "watermark", "signs with readable words", "people close up"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th01b_thames_dead.png** (9:16), EDIT of th01a
```json
{
  "type": "edit of the previous image (keep every building, the bridge, the camera and the framing exactly the same)",
  "subject": "the same view of the River Thames, but the river is dead: thick black-brown sewage-coloured water, a greasy oily sheen, floating rubbish and dead fish belly-up near the banks, no boats, no birds; the sky is a heavy brown-grey haze",
  "camera": "identical to the original image",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows",
  "lighting": "dim, hazy, sickly yellow-grey light",
  "avoid": ["text", "logos", "watermark", "any change to the buildings or the bridge"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th02_yamuna_foam.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "aerial view of the Yamuna river in Delhi covered in thick white toxic foam, the foam piling in mounds along the water near a concrete barrage, dark grey water showing between the foam, the Delhi skyline faint in smog behind, a few small figures standing on the far bank",
  "camera": "drone shot from about 80 m up, three-quarter angle looking along the river, the river running from the bottom centre up into the frame",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows",
  "lighting": "pale hazy winter morning, soft diffuse light, smog in the distance",
  "avoid": ["text", "logos", "watermark", "readable signs", "faces close up"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th03_victorian_outfalls.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "the River Thames in London in 1858: a stone river wall with several large brick outfall pipes pouring brown sewage into the river, the water thick and brown, steam and a yellow haze rising off it, wooden sailing barges, and the old Houses of Parliament half hidden in the haze in the distance; a few Victorian men and women on the bank covering their noses with handkerchiefs",
  "camera": "low angle from the river bank at the water level, the pipes large in the foreground",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows, period-accurate clothing and architecture",
  "lighting": "hot hazy summer afternoon, sun glowing through yellow smog",
  "avoid": ["text", "logos", "watermark", "modern objects"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th04_parliament_stink.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "inside the old House of Commons in summer 1858: Victorian members of parliament in dark frock coats on green benches, many holding white handkerchiefs to their noses, one standing to speak with a disgusted face, heavy curtains at tall gothic windows that look out on a hazy river",
  "camera": "wide shot from the end of the chamber at eye level",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows, period-accurate costume and interior",
  "lighting": "warm hazy daylight through the windows, dust in the air",
  "avoid": ["text", "logos", "watermark", "real politicians' likeness"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th05_bazalgette.png** (1:1)
```json
{
  "type": "head-and-shoulders portrait on a plain white background, for cutting out (AI illustration of a historical figure)",
  "subject": "Sir Joseph Bazalgette, the Victorian civil engineer, as in his 1860s photographs: a slim man in his forties with dark hair, a large drooping moustache and long sideburns, a serious, determined look, a dark frock coat, waistcoat and a white high-collared shirt with a dark cravat",
  "camera": "head and shoulders, front view turned slightly to the right, eye level, the shoulders cut off cleanly at the bottom of the frame",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows, natural skin detail",
  "lighting": "soft warm key light from the upper left, a cool fill from the right, a crisp rim light",
  "background": "plain pure white, no shadow",
  "avoid": ["text", "logos", "watermark"],
  "aspect_ratio": "1:1",
  "output": "largest size available (4K if possible)"
}
```

---

**th06_sewer_construction.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "construction of a huge Victorian brick sewer tunnel in London in the 1860s: a tall egg-shaped brick tunnel disappearing into the distance, workers in flat caps laying bricks on wooden scaffolding, oil lamps, wheelbarrows, a foreman holding rolled plans",
  "camera": "inside the tunnel at eye level, looking down its length, strong one-point perspective",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows, period-accurate",
  "lighting": "warm lamplight with a shaft of daylight from an open shaft above",
  "avoid": ["text", "logos", "watermark", "modern equipment"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th07_thames_1957.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "the River Thames in London in the 1950s, declared biologically dead: flat grey lifeless water with an oily film, dead fish floating, rubbish caught against the river wall, factory chimneys and power-station smoke on the bank, a 1950s man in a raincoat and hat looking down at the water",
  "camera": "from the embankment at eye level looking along the river",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows, slightly desaturated 1950s look",
  "lighting": "overcast, flat grey light",
  "avoid": ["text", "logos", "watermark"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th08_treatment_plant.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "a large modern sewage treatment works beside a wide river, seen from the air: rows of round settling tanks with clear water, rectangular aeration basins with white bubbles, clean pipework and walkways, the river beside it calm and clean",
  "camera": "drone shot from about 150 m up, looking straight down at an angle",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows",
  "lighting": "bright clear afternoon",
  "avoid": ["text", "logos", "watermark", "company names"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th09_oxygen_boat.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "a small working oxygenation vessel on the River Thames in London: a sturdy blue-and-white workboat with tanks and machinery on deck, a trail of white bubbles boiling up in the water behind it, the London skyline and a bridge in the distance",
  "camera": "low drone shot from behind and above the boat, the bubble trail leading into the frame",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows, lively water detail",
  "lighting": "golden late-afternoon sun",
  "avoid": ["text", "logos", "watermark", "ship names", "company names"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th10_super_sewer.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "inside a brand-new giant concrete sewer tunnel deep under London, perfectly round, about 7 metres across, smooth segmented concrete rings disappearing into the distance, work lights along the wall, two engineers in orange hi-vis and white helmets small in the middle for scale",
  "camera": "centre of the tunnel at eye level, strong one-point perspective",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows",
  "lighting": "cool white work lights with warm highlights",
  "avoid": ["text", "logos", "watermark", "company names on clothing"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th11_chhath_yamuna.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "Chhath Puja at dawn on the Yamuna in Delhi: women in bright saris standing waist-deep in the river holding bamboo soop baskets with fruit and diyas toward the rising sun, families on the bank, marigolds on the water, and patches of white foam drifting on the river around them",
  "camera": "from the river bank at a low angle, the devotees in the middle distance silhouetted against the sun, no faces close up",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows, respectful and beautiful",
  "lighting": "orange sunrise through haze, warm rim light on the water",
  "avoid": ["text", "logos", "watermark", "faces close up", "anything disrespectful"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th12_najafgarh_drain.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "a huge open urban drain in Delhi pouring black wastewater into the Yamuna: a wide concrete channel full of dark foaming water and plastic waste rushing into the grey river, the dark plume spreading into the water, the Delhi skyline in smog behind",
  "camera": "drone shot from about 60 m up at the point where the drain meets the river",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows",
  "lighting": "hazy grey daylight",
  "avoid": ["text", "logos", "watermark", "readable signs"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th13_treated_meets_dirty.png** (9:16)
```json
{
  "type": "full-frame scene",
  "subject": "the outlet of a sewage treatment plant in Delhi: a concrete channel of clear treated water flowing out on the left and meeting a dark, foaming untreated drain on the right; where they meet, the clear water turns dark again before reaching the river",
  "camera": "drone shot from about 40 m up looking straight down at the meeting point",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows",
  "lighting": "hazy midday",
  "avoid": ["text", "logos", "watermark"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**th16_yamuna_clean_imagined.png** (9:16), EDIT of th02
```json
{
  "type": "edit of the Yamuna foam image (keep the barrage, the banks, the skyline, the camera and the framing exactly the same)",
  "subject": "the same view of the Yamuna in Delhi imagined clean: no foam at all, clear blue-green water with gentle ripples, a small wooden boat, birds over the water, green banks, the sky clear and the skyline sharp",
  "camera": "identical to the original image",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows",
  "lighting": "clear bright morning",
  "avoid": ["text", "logos", "watermark", "any change to the barrage, banks or buildings"],
  "aspect_ratio": "9:16",
  "output": "largest size available (4K if possible)"
}
```

---

**Cut-outs on white** (1:1 each): same style line, plain pure white background, no floor, no shadow, nothing else in frame.
- **th17_fish.png**: "a silver European sea bass leaping, body curved, droplets flying"
- **th18_seal.png**: "a grey harbour seal popping its head and shoulders out of water, wet whiskers, curious eyes, a small ring of water around it"
- **th19_seahorse.png**: "a small short-snouted seahorse, brown-olive with fine texture, tail curled"
- **th20_shark.png**: "a small tope shark swimming, side view, sleek grey body"

```json
{
  "type": "single animal on a plain white background, for cutting out",
  "subject": "<the line above>",
  "camera": "side view at eye level, the whole animal fully in frame with empty space around it",
  "style": "Unreal Engine 5 cinematic render, photoreal with a light stylised touch, Lumen global illumination, physically based materials, soft ray-traced shadows, real skin and scale detail",
  "lighting": "soft cool studio light from the upper left, a warm fill from the right",
  "background": "plain pure white, no water surface, no floor, no shadow",
  "avoid": ["text", "logos", "watermark"],
  "aspect_ratio": "1:1",
  "output": "largest size available (4K if possible)"
}
```

Drawn in code (no image needed): the heart-monitor line, the clean-water front and its wipe, the maps (London, India, the
Yamuna route, the Delhi stretch, the two drains), the sewer lines and arrows, the super sewer under the river, the
counters, the keywords and the "कल्पना" tag on th16.
