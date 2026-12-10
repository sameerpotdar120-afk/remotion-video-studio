# सिकंदर और भारत: Veo prompts (scenes 11–82)

29 clips (21 priority A, 8 priority B), plus 7 morph transitions for the biggest moments. The intro's V01–V03
are reused: V01 (horses refuse the Jhelum) in scene 48, V02 (the Nanda army) in scene 63, V03 (the Beas camp in the
rain) in scene 64. The GPT images are in `prompts_gpt.md`. A plain-text copy of these prompts is `prompts_veo.txt`.

## How to generate (read once)

- **Paste each prompt on its own, whole.** Every prompt spells out the place, the year, the action second by second,
  the camera (lens, height, direction, speed), the light, the colour grade, the atmosphere, the period details, the
  anatomy rules and what must not appear. Long on purpose: what Veo isn't told, it invents.
- **One generation per clip, 8 seconds.** I use the best 2–5 s; the map carries the rest. If a take comes back wrong,
  redo that one only.
- **Check every clip before you keep it.** Each prompt has a "Check before you accept" list. Watch it frame by frame
  where needed: tusks (exactly two), horse legs (four, never merging), no stirrups, no Roman or medieval armour, no
  domes, no text, no recognisable face, and the camera really moving from the first frame.
- **No real people, ever.** Veo shows only generic soldiers, crowds, animals and places. Alexander, Porus, Darius and
  everyone named come only from the GPT images.
- **Priority:** A clips are needed for the edit. B clips make it richer; if credits run short, skip B first.
- **Sound is muted.** I build every sound from literal SFX, so pick "no audio" if it saves credits.
- **Morphs (7): two steps.**
  1. Generate the live clip (for example V06) now, like any other.
  2. When we build that scene, I render the exact map frame and cut the first frame out of your clip, and send you
     both stills.
  3. Then generate the morph (V06-M) with "first and last frame": image 1 = my map frame as the FIRST frame, image 2
     = the clip's first frame as the LAST frame. The morph prompt is under each morph clip.
- **Names:** save each as V04.mp4 … V32.mp4 and V06-M.mp4 etc. I remove the Gemini star with
  `tools/russia/destar.py` and label every clip "AI video" on screen. They stay out of git.

## All clips at a glance

| Clip | Scene | Priority | What | Morph |
|---|---|---|---|---|
| V04 | 15 | B | a royal courier changes horses on the Royal Road |  |
| V05 | 21 | B | the Macedonian infantry drill at dawn |  |
| V06 | 22 | A | the phalanx advances: a moving wall of pikes | yes (V06-M) |
| V07 | 25 | A | the cavalry charge at Chaeronea |  |
| V08 | 27, 60 | A | Thebes in ruins at dusk |  |
| V09 | 28 | B | the fleet crosses the Hellespont |  |
| V10 | 29 | A | horses plunge into the Granicus | yes (V10-M) |
| V11 | 31 | A | the Persian army breaks and flees at Issus |  |
| V12 | 34 | A | the causeway at Tyre under arrow fire | yes (V12-M) |
| V13 | 36 | A | Gaugamela: the Persian line at dawn |  |
| V14 | 37 | A | scythed chariots charge and the lanes open | yes (V14-M) |
| V15 | 39, 60 | A | Persepolis burns at night |  |
| V16 | 41 | B | an ambush in the Sogdian mountains |  |
| V17 | 42 | A | the empty feast hall at Samarkand |  |
| V18 | 43 | A | the army crosses the Hindu Kush in snow |  |
| V19 | 47 | A | the Jhelum in flood, the two camps |  |
| V20 | 49 | B | torches and shouting on the bank at night |  |
| V21 | 50 | A | the storm crossing | yes (V21-M) |
| V22 | 51 | B | chest-deep through the second channel |  |
| V23 | 52 | A | the chariots sink in the mud |  |
| V24 | 54 | A | the wall of elephants |  |
| V25 | 56 | A | elephants against the pike wall | yes (V25-M) |
| V26 | 70 | A | the march through the Gedrosian desert |  |
| V27 | 71 | B | Babylon at night |  |
| V28 | 71 | A | a single lamp in the dark room |  |
| V29 | 77 | A | Seleucus's army crosses the Indus |  |
| V30 | 78 | A | five hundred elephants |  |
| V31 | 79 | B | Pataliputra's wooden walls |  |
| V32 | 80 | A | the Indian elephants at Ipsus | yes (V32-M) |

---

## 2. Map primer (scenes 13–16)

### V04 · scene 15 · priority B · a royal courier changes horses on the Royal Road

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: The Persian Royal Road in about 340 BC: a straight road of packed earth across a dry, high plain with bare brown mountains far away; beside the road a relay station: a square mud-brick building with a flat roof, a walled yard, a stone well, and fresh horses tied in the shade of a reed awning; a groom holds a fresh grey horse by the bridle at the roadside.

ACTION, SECOND BY SECOND: 0–3 s: a royal courier gallops in from the LEFT along the road on a sweating bay horse, dust streaming behind him, and pulls up hard beside the grey horse. 3–6 s: he swings down and hands a sealed leather message pouch up to a second courier who is already sitting on the fresh grey horse. 6–8 s: the new courier kicks off and gallops away down the road to the RIGHT; the dust hangs in the air; the first horse stands blowing, head down.

CAMERA: 35 mm lens look, camera about 1.5 m high beside the road, already moving on the first frame: a smooth sideways track to the RIGHT that follows the action and ends looking down the empty road; stabilised, no shake. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Hot late-morning sun from the LEFT, crisp short shadows, heat shimmer over the far road.

COLOUR GRADE: Dry palette of sandy ochre, dusty brown and pale sky blue. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Dust kicked up by hooves drifting right in a light wind.

HISTORICAL ACCURACY: Achaemenid Persian army, 4th century BC: soldiers in soft felt hoods (tiaras) whose side flaps wrap under the chin, long-sleeved knee-length tunics over trousers in purple, saffron, brown and off-white, scale-armour shirts on some, short composite bows in a combined bow-case and quiver, short spears, large rectangular wicker shields (spara), and the akinakes (a short straight sword in a scabbard hung on the right hip). No turbans, no Arab or Ottoman dress, no curved scimitars, no chain mail, no metal plate armour. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no camels, no turbans, no Arab dress, no stirrups, no saddles with horns; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Riders in felt hoods and trousers, no turbans.
- No stirrups.
- One continuous shot.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Inset over the Royal Road line while the '7 दिन' bar fills.

---

## 4. Philip की मशीन (scenes 21–24)

### V05 · scene 21 · priority B · the Macedonian infantry drill at dawn

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: A flat training ground on the Macedonian plain at dawn, about 350 BC: a block of about two hundred Macedonian infantrymen sixteen ranks deep stands in perfect order; dew on the grass; low hills behind.

ACTION, SECOND BY SECOND: 0–3 s: the block stands still, every sarissa held upright: a dense forest of 6-metre pikes. 3–6 s: on one command all the pikes come down together in one smooth wave: the first five ranks level theirs forward, the ranks behind hold theirs angled up. 6–8 s: the whole block steps forward three paces in perfect step; dust rises from their feet.

CAMERA: 50 mm lens look, eye level from the side of the block's front corner, already moving on the first frame: a slow dolly to the RIGHT along the front ranks; no shake. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Low dawn sun from the LEFT behind the block, backlighting the dust and the pike heads.

COLOUR GRADE: Pale dawn palette: peach sky, cool blue-grey shadows. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Thin ground mist, dust from the step.

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no Roman shields, no flags with writing, no officer close-up; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- The pikes are very long (about 3.5× a man).
- Small shields on the shoulders, not big round shields.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* DIVE from the map's soldier tokens.

### V06 · scene 22 · priority A · the phalanx advances: a moving wall of pikes

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Head-on view of a Macedonian phalanx advancing across a dry, dusty plain in about 340 BC: sixteen ranks deep, about sixty men wide; the front five ranks hold their sarissas levelled forward, so their iron points stick out far in front of the first rank in layers, like a moving wall of spears; the rear ranks hold their pikes angled up, a swaying forest above them; small round shields on their shoulders.

ACTION, SECOND BY SECOND: 0–3 s: the phalanx walks steadily toward the camera, in step; the pike points sway slightly together. 3–6 s: the same steady advance; dust rises from hundreds of feet and drifts across the front rank. 6–8 s: the pike points fill more of the frame; the march never stops.

CAMERA: 28 mm lens look, camera about 1 m above the ground in front of the phalanx, already moving on the first frame: slowly moving BACKWARD so the wall keeps its distance while filling more of the frame; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Hard afternoon sun from the LEFT, sharp glints on the pike heads and bronze helmets.

COLOUR GRADE: Dusty palette of ochre, faded red and dull bronze. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Dust clouds rolling low across the ground.

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no Roman shields or armour, no faces in close-up, no flags with writing; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Points of five ranks project in front of the first rank.
- Pikes look about 6 m long.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* MORPH in from the map (V06-M), out by DIVE through the dust.

#### V06-M · the morph into V06 (generate only after I send the two frames)

```
FORMAT: live-action cinematic transition, 16:9, the highest resolution available, 8 seconds, ONE continuous camera move with no cut, no dissolve and no fade.

FIRST FRAME: the attached image 1, exactly as it is: our black-and-white satellite map of the Macedonian plain from above, with a block of small gold soldier tokens in sixteen rows in the centre.
LAST FRAME: the attached image 2, exactly as it is: the first frame of clip V06 (the phalanx advances: a moving wall of pikes).

WHAT HAPPENS: the camera starts looking straight down at the flat map and dives toward the place where the tokens stand. 0–2 s: the map's thin lines and the colour highlight fade away; the flat grey satellite terrain starts to gain real height: hills swell, rivers and seas become real water, the ground takes on texture. 2–5 s: natural colour bleeds into the terrain from the place of the highlight outward; the small tokens rise and grow into the real people, animals and objects of the last frame, each token becoming the thing it stood for in the same spot; the camera keeps diving and starts to tilt up from looking down toward the horizon. 5–8 s: the camera settles exactly into the position, angle and lens of the last frame, and the scene is fully real, matching image 2 in every detail.

CAMERA: one smooth, continuous, accelerating-then-easing dive and tilt; no shake, no spin, no zoom-burst.

COLOUR GRADE: from the black-and-white map grade at the start to the colour grade of image 2 at the end, changing gradually. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: map lettering, labels or numbers appearing at any point; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Frame 1 is exactly my map frame; the last frame is exactly the clip's first frame.
- No cut or dissolve: one continuous dive.
- No lettering appears at any point.

---

## 5. 20 साल का राजा (scenes 25–27)

### V07 · scene 25 · priority A · the cavalry charge at Chaeronea

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: The plain of Chaeronea in central Greece, August 338 BC: a wedge of about forty Macedonian Companion cavalrymen charges across a dusty plain toward a line of Greek hoplites with large round bronze shields and crested helmets who brace in a tight shield wall.

ACTION, SECOND BY SECOND: 0–3 s: the wedge thunders from the RIGHT toward the LEFT past the camera, lances levelled, cloaks streaming. 3–6 s: the hoplite line ahead braces, shields locking. 6–8 s: the front of the wedge reaches the line and the impact disappears into a burst of dust.

CAMERA: 24 mm lens look, low at about knee height beside the charge, already moving on the first frame: tracking LEFT with the riders at their speed; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Bright midday sun from the LEFT, high and hard.

COLOUR GRADE: Dusty bright palette: ochre, bronze, faded red. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Thick dust from the hooves.

HISTORICAL ACCURACY: Macedonian Companion cavalry, 4th century BC: bronze Boeotian helmets (a rounded crown with a wide, flaring, folded brim), white linen cuirasses with bronze shoulder-pieces, short cloaks in purple, dark red or saffron pinned at the right shoulder, a cornel-wood lance (xyston) about 3.5 metres long with an iron point at each end, and the kopis (a single-edged, forward-curving chopping sword). Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no stirrups, no blood, no close-up faces, no Roman armour; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Riders have no stirrups.
- Hoplites with big round shields (they are the Greek enemy; that's correct).
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* DIVE through the dust from Boeotia; 2 s used.

### V08 · scene 27, 60 · priority A · Thebes in ruins at dusk

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: The city of Thebes in Greece just after its destruction in 335 BC, at dusk: streets of collapsed mud-brick houses, broken stone walls, blackened roof beams, a toppled painted column, smoke rising from smouldering ruins; a few Macedonian soldiers walk away through the far end of the street (small, backs to camera).

ACTION, SECOND BY SECOND: 0–3 s: smoke drifts across the ruins; embers glow in the rubble. 3–6 s: a burning roof beam slowly sags; sparks rise. 6–8 s: the distant soldiers disappear into the smoke.

CAMERA: 28 mm lens look, already moving on the first frame: a slow crane down from about 6 m to 2 m combined with a slow push forward along the ruined street; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Dusk sky from the LEFT, orange ember light from the ruins.

COLOUR GRADE: Grey-brown smoke over a dull orange sky; ash greys. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Smoke, ash flakes falling, embers.

HISTORICAL ACCURACY: Macedonian and Greek architecture of the 4th century BC: Doric stone columns coated in white stucco, red terracotta roof tiles, walls of stone and mud-brick plastered white or ochre, pebble-mosaic floors, painted wooden doors. No Roman arches, no domes, no concrete, no glass windows. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no bodies, no blood, no people close to camera; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- No bodies anywhere.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* DIVE through smoke; reused in the scene-60 STROBE.

---

## 6. Asia में कदम (scenes 28–30)

### V09 · scene 28 · priority B · the fleet crosses the Hellespont

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Spring 334 BC, the Hellespont (today's Dardanelles) on a bright, windy morning: a fleet of about 160 ancient warships (triremes: long, low black hulls, three banks of oars, square linen sails, bronze rams at the bow, painted eyes on the bows) and broad, round-hulled cargo ships carrying horses and soldiers crosses from the European shore on the LEFT to the Asian shore on the RIGHT.

ACTION, SECOND BY SECOND: 0–3 s: oars rise and fall in rhythm; white water at the bows. 3–6 s: the leading ships near the Asian shore; sails fill in the wind. 6–8 s: the first ship's bow reaches the beach.

CAMERA: Aerial, about 60 m high, 35 mm lens look, angled 40° down, already moving on the first frame: a slow forward flight over the fleet toward the Asian coast; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Morning sun from the LEFT, sparkling water.

COLOUR GRADE: Clean deep blue-green sea, black hulls, off-white sails. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Wind spray, gulls.

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no cannons, no portholes, no flags with writing, no modern boats; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Oars, not engines; no portholes.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Over the strait while army chips count.

### V10 · scene 29 · priority A · horses plunge into the Granicus

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: The Granicus river in north-west Asia Minor, May 334 BC, afternoon: Macedonian Companion cavalry charges down a steep, muddy bank into the fast brown river toward the far bank, where Persian horsemen in felt hoods wait with javelins raised.

ACTION, SECOND BY SECOND: 0–3 s: the first riders slide down the steep bank, the horses' haunches low, mud spraying. 3–6 s: horses crash into the waist-deep water with big white spray. 6–8 s: they surge across toward the far bank; Persian javelins fly.

CAMERA: 24 mm lens look, camera at the water's edge, low, already moving on the first frame: a pan to the LEFT that follows the riders into the river; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Afternoon sun from the LEFT, sparkling spray.

COLOUR GRADE: Muddy browns, bronze, saffron and purple accents. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Water spray, mud, dust on the far bank.

HISTORICAL ACCURACY: Macedonian Companion cavalry, 4th century BC: bronze Boeotian helmets (a rounded crown with a wide, flaring, folded brim), white linen cuirasses with bronze shoulder-pieces, short cloaks in purple, dark red or saffron pinned at the right shoulder, a cornel-wood lance (xyston) about 3.5 metres long with an iron point at each end, and the kopis (a single-edged, forward-curving chopping sword). Achaemenid Persian army, 4th century BC: soldiers in soft felt hoods (tiaras) whose side flaps wrap under the chin, long-sleeved knee-length tunics over trousers in purple, saffron, brown and off-white, scale-armour shirts on some, short composite bows in a combined bow-case and quiver, short spears, large rectangular wicker shields (spara), and the akinakes (a short straight sword in a scabbard hung on the right hip). No turbans, no Arab or Ottoman dress, no curved scimitars, no chain mail, no metal plate armour. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no stirrups, no blood, no close-up faces; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Horses have four legs each in the water.
- No stirrups.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* MORPH in (V10-M); STROBE pages follow.

#### V10-M · the morph into V10 (generate only after I send the two frames)

```
FORMAT: live-action cinematic transition, 16:9, the highest resolution available, 8 seconds, ONE continuous camera move with no cut, no dissolve and no fade.

FIRST FRAME: the attached image 1, exactly as it is: our black-and-white satellite close-up of the Granicus river (a thin blue line) with gold cavalry tokens on the west bank and crimson tokens on the east bank.
LAST FRAME: the attached image 2, exactly as it is: the first frame of clip V10 (horses plunge into the Granicus).

WHAT HAPPENS: the camera starts looking straight down at the flat map and dives toward the place where the tokens stand. 0–2 s: the map's thin lines and the colour highlight fade away; the flat grey satellite terrain starts to gain real height: hills swell, rivers and seas become real water, the ground takes on texture. 2–5 s: natural colour bleeds into the terrain from the place of the highlight outward; the small tokens rise and grow into the real people, animals and objects of the last frame, each token becoming the thing it stood for in the same spot; the camera keeps diving and starts to tilt up from looking down toward the horizon. 5–8 s: the camera settles exactly into the position, angle and lens of the last frame, and the scene is fully real, matching image 2 in every detail.

CAMERA: one smooth, continuous, accelerating-then-easing dive and tilt; no shake, no spin, no zoom-burst.

COLOUR GRADE: from the black-and-white map grade at the start to the colour grade of image 2 at the end, changing gradually. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: map lettering, labels or numbers appearing at any point; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Frame 1 is exactly my map frame; the last frame is exactly the clip's first frame.
- No cut or dissolve: one continuous dive.
- No lettering appears at any point.

---

## 7. दो बार भागा शहंशाह (scenes 31–39)

### V11 · scene 31 · priority A · the Persian army breaks and flees at Issus

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: The plain of Issus, November 333 BC: seen past a line of Macedonian pike shafts, a huge mass of Persian infantry in felt hoods and long-sleeved tunics turns and runs away from the camera toward the mountains, dropping wicker shields and spears; banners on poles topple.

ACTION, SECOND BY SECOND: 0–3 s: the front of the Persian mass wavers and the first men turn. 3–6 s: the whole mass breaks and runs; shields and spears fall. 6–8 s: dust swallows the fleeing army.

CAMERA: 50 mm lens look, eye level from behind a line of Macedonian pike shafts that stand out of focus in the foreground, already moving on the first frame: a slow push forward between the shafts; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Afternoon sun from the LEFT, dust lit gold.

COLOUR GRADE: Dusty ochre with saffron and purple cloth accents. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Thick dust.

HISTORICAL ACCURACY: Achaemenid Persian army, 4th century BC: soldiers in soft felt hoods (tiaras) whose side flaps wrap under the chin, long-sleeved knee-length tunics over trousers in purple, saffron, brown and off-white, scale-armour shirts on some, short composite bows in a combined bow-case and quiver, short spears, large rectangular wicker shields (spara), and the akinakes (a short straight sword in a scabbard hung on the right hip). No turbans, no Arab or Ottoman dress, no curved scimitars, no chain mail, no metal plate armour. Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no blood, no bodies, no close-up faces; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Persians in felt hoods, running away from camera.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* As Darius's token flees and the crimson tokens dissolve.

### V12 · scene 34 · priority A · the causeway at Tyre under arrow fire

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: The siege of Tyre, 332 BC: on the end of a half-built causeway of stones in the sea, workers tip rocks into the water while soldiers hold up big wicker screens; across about 100 m of water, the tall stone walls of the island city loom; arrows rain down from the walls; two tall wooden siege towers covered with hides stand at the tip of the causeway; waves splash against the stones.

ACTION, SECOND BY SECOND: 0–3 s: workers tip a cart of rocks into the sea; splash. 3–6 s: a volley of arrows from the walls thuds into the wicker screens. 6–8 s: the siege towers sway slightly as the work goes on.

CAMERA: 28 mm lens look, low over the water beside the causeway, already moving on the first frame: a slow push forward toward the island walls; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Morning sun from the LEFT.

COLOUR GRADE: Blue-green sea, sandy stone, dark wood and hide. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Sea spray, dust from tipped stones.

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no cannons, no blood, no modern harbour; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Causeway unfinished; island walls across water.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* MORPH in (V12-M); then our cross-fade to today's Sentinel-2 plate.

#### V12-M · the morph into V12 (generate only after I send the two frames)

```
FORMAT: live-action cinematic transition, 16:9, the highest resolution available, 8 seconds, ONE continuous camera move with no cut, no dissolve and no fade.

FIRST FRAME: the attached image 1, exactly as it is: our black-and-white satellite view of the Tyre coast with a thin gold line (the causeway) growing from the shore toward a small island.
LAST FRAME: the attached image 2, exactly as it is: the first frame of clip V12 (the causeway at Tyre under arrow fire).

WHAT HAPPENS: the camera starts looking straight down at the flat map and dives toward the place where the tokens stand. 0–2 s: the map's thin lines and the colour highlight fade away; the flat grey satellite terrain starts to gain real height: hills swell, rivers and seas become real water, the ground takes on texture. 2–5 s: natural colour bleeds into the terrain from the place of the highlight outward; the small tokens rise and grow into the real people, animals and objects of the last frame, each token becoming the thing it stood for in the same spot; the camera keeps diving and starts to tilt up from looking down toward the horizon. 5–8 s: the camera settles exactly into the position, angle and lens of the last frame, and the scene is fully real, matching image 2 in every detail.

CAMERA: one smooth, continuous, accelerating-then-easing dive and tilt; no shake, no spin, no zoom-burst.

COLOUR GRADE: from the black-and-white map grade at the start to the colour grade of image 2 at the end, changing gradually. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: map lettering, labels or numbers appearing at any point; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Frame 1 is exactly my map frame; the last frame is exactly the clip's first frame.
- No cut or dissolve: one continuous dive.
- No lettering appears at any point.

### V13 · scene 36 · priority A · Gaugamela: the Persian line at dawn

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Dawn, 1 October 331 BC, the flat plain of Gaugamela in today's northern Iraq: an immense Persian army drawn up across the plain for kilometres: in front a line of chariots with long curved blades on their wheels, behind them dense infantry blocks with wicker shields, huge masses of cavalry on both wings, and a few war elephants near the centre; plain coloured banners; campfire smoke from the night.

ACTION, SECOND BY SECOND: 0–3 s: the army stands; banners stir in the breeze. 3–6 s: horses shift; dust starts to rise along the line. 6–8 s: the full size of the army is revealed.

CAMERA: Aerial, 35 mm lens look, already moving on the first frame: rising slowly and pulling back from about 50 m to 150 m to reveal the size; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Low dawn sun from the LEFT, long shadows.

COLOUR GRADE: Pale dawn palette: peach haze, blue-grey shadows. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Thin dust and smoke haze.

HISTORICAL ACCURACY: Achaemenid Persian army, 4th century BC: soldiers in soft felt hoods (tiaras) whose side flaps wrap under the chin, long-sleeved knee-length tunics over trousers in purple, saffron, brown and off-white, scale-armour shirts on some, short composite bows in a combined bow-case and quiver, short spears, large rectangular wicker shields (spara), and the akinakes (a short straight sword in a scabbard hung on the right hip). No turbans, no Arab or Ottoman dress, no curved scimitars, no chain mail, no metal plate armour. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands. Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no flags with writing, no close-up faces; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Chariots with blades on the wheel hubs.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Behind the '10,00,000' punch.

### V14 · scene 37 · priority A · scythed chariots charge and the lanes open

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Gaugamela, 331 BC: Persian scythed chariots charge across a flat, dusty plain toward the Macedonian infantry line; each chariot drawn by four horses, long curved iron blades fixed to the wheel hubs and spikes on the pole.

ACTION, SECOND BY SECOND: 0–3 s: the chariots race toward the line, blades spinning. 3–6 s: on command the Macedonian line opens lanes: groups of men step aside left and right, making gaps; the chariots race through the gaps. 6–8 s: the lanes close behind them.

CAMERA: 35 mm lens look, about 15 m high behind the Macedonian line, already moving on the first frame: a slow push forward over their heads; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Hard midday sun from the LEFT.

COLOUR GRADE: Dusty ochre and bronze. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Dust trails behind the wheels.

HISTORICAL ACCURACY: Achaemenid Persian army, 4th century BC: soldiers in soft felt hoods (tiaras) whose side flaps wrap under the chin, long-sleeved knee-length tunics over trousers in purple, saffron, brown and off-white, scale-armour shirts on some, short composite bows in a combined bow-case and quiver, short spears, large rectangular wicker shields (spara), and the akinakes (a short straight sword in a scabbard hung on the right hip). No turbans, no Arab or Ottoman dress, no curved scimitars, no chain mail, no metal plate armour. Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no blood, no injuries shown, no close-up faces; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Four horses per chariot.
- The lanes open and the chariots pass through.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* MORPH in (V14-M); the token lanes repeat it on the map.

#### V14-M · the morph into V14 (generate only after I send the two frames)

```
FORMAT: live-action cinematic transition, 16:9, the highest resolution available, 8 seconds, ONE continuous camera move with no cut, no dissolve and no fade.

FIRST FRAME: the attached image 1, exactly as it is: our black-and-white satellite plate of the Gaugamela plain from above, with a crimson line of chariot tokens facing a gold block of phalanx tokens.
LAST FRAME: the attached image 2, exactly as it is: the first frame of clip V14 (scythed chariots charge and the lanes open).

WHAT HAPPENS: the camera starts looking straight down at the flat map and dives toward the place where the tokens stand. 0–2 s: the map's thin lines and the colour highlight fade away; the flat grey satellite terrain starts to gain real height: hills swell, rivers and seas become real water, the ground takes on texture. 2–5 s: natural colour bleeds into the terrain from the place of the highlight outward; the small tokens rise and grow into the real people, animals and objects of the last frame, each token becoming the thing it stood for in the same spot; the camera keeps diving and starts to tilt up from looking down toward the horizon. 5–8 s: the camera settles exactly into the position, angle and lens of the last frame, and the scene is fully real, matching image 2 in every detail.

CAMERA: one smooth, continuous, accelerating-then-easing dive and tilt; no shake, no spin, no zoom-burst.

COLOUR GRADE: from the black-and-white map grade at the start to the colour grade of image 2 at the end, changing gradually. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: map lettering, labels or numbers appearing at any point; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Frame 1 is exactly my map frame; the last frame is exactly the clip's first frame.
- No cut or dissolve: one continuous dive.
- No lettering appears at any point.

### V15 · scene 39, 60 · priority A · Persepolis burns at night

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Night in 330 BC: the great palace terrace of Persepolis on fire: a forest of tall, slender fluted stone columns with double-bull capitals stands against walls of flame; cedar roof beams collapse in showers of sparks; in the foreground the grand stone stairway, carved with reliefs of tribute bearers, glows orange. No people.

ACTION, SECOND BY SECOND: 0–3 s: flames roar between the columns. 3–6 s: a roof beam breaks and falls in a burst of sparks. 6–8 s: smoke rolls up into the night sky.

CAMERA: 28 mm lens look, already moving on the first frame: a slow crane up the stairway toward the burning hall; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Firelight only.

COLOUR GRADE: Deep orange and amber fire against near-black; the dark keeps detail. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Sparks, embers, heavy smoke.

HISTORICAL ACCURACY: Achaemenid Persian architecture: Persepolis-style halls of tall, slender, fluted stone columns crowned with double-bull capitals, cedar roof beams, grand double stone stairways carved with reliefs of tribute bearers, mud-brick walls. No domes, no pointed arches, no minarets, no blue tiled domes (Islamic architecture is more than 1,000 years later). Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no people, no domes; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Double-bull capitals on the columns.
- No people.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Inset card while the Persepolis pin burns; STROBE in scene 60.

---

## 8. आधा हिसाब (scenes 40–42)

### V16 · scene 41 · priority B · an ambush in the Sogdian mountains

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: A narrow mountain valley in Sogdiana (today's Uzbekistan and Tajikistan), 329 BC: a Macedonian baggage column of mules and soldiers moves along a rocky track beside a cold river; bare brown mountains rise on both sides.

ACTION, SECOND BY SECOND: 0–3 s: the column plods along; quiet. 3–6 s: mounted horse archers in pointed felt caps and quilted coats appear on the ridge and loose a volley of arrows. 6–8 s: they wheel their horses and vanish over the ridge in dust.

CAMERA: 50 mm lens look, from across the valley at the height of the track, already moving on the first frame: a slow pan to the RIGHT; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Cold afternoon sun from the LEFT.

COLOUR GRADE: Cool brown and grey mountain palette. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Dust on the ridge, river spray.

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no blood, no stirrups, no close-up faces; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- The riders vanish; no fight shown up close.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Behind the ambush icons.

### V17 · scene 42 · priority A · the empty feast hall at Samarkand

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: The aftermath of a royal feast at Maracanda (Samarkand), 328 BC, at night: a long hall with wooden pillars and hanging woven rugs, low couches with cushions, overturned gold and silver wine cups, dark red wine spilled across the stone floor, scattered fruit and bread, guttering oil lamps; a long cavalry spear lying across the floor. No people.

ACTION, SECOND BY SECOND: 0–3 s: a gold cup still rolls slowly across the floor. 3–6 s: it comes to rest against the spear shaft. 6–8 s: a lamp flame flickers and dims.

CAMERA: 35 mm lens look, low near the floor, already moving on the first frame: a slow dolly forward along the floor toward the spear; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Warm guttering oil lamps.

COLOUR GRADE: Amber lamp light, deep brown shadows. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Lamp smoke drifting.

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no people, no bodies, no blood (the spill is wine); no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- No people anywhere.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* DIVE through torch smoke; red X on Cleitus's card.

---

## 9. भारत (scenes 43–46)

### V18 · scene 43 · priority A · the army crosses the Hindu Kush in snow

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Spring 327 BC, a high snowy pass in the Hindu Kush: a long column of Macedonian soldiers and pack mules climbs through deep snow, wrapped in cloaks, pikes over their shoulders; wind blows snow off the ridges; jagged white peaks all round.

ACTION, SECOND BY SECOND: 0–3 s: the column trudges upward away from the camera. 3–6 s: a gust blows a veil of snow across them. 6–8 s: the column reaches the top of the pass and the peaks open up.

CAMERA: 35 mm lens look, behind the column, already moving on the first frame: a slow push forward with a slight rise; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Cold, bright high-altitude sun from the LEFT.

COLOUR GRADE: Cold white and blue-grey with faded red cloaks. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Blowing snow, breath vapour.

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no close-up faces, no modern climbing gear; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Pikes and cloaks; no modern gear.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* DIVE from the white arrow over the Hindu Kush.

---

## 10. Jhelum की वो रात (scenes 47–61)

### V19 · scene 47 · priority A · the Jhelum in flood, the two camps

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Dusk in the summer of 326 BC: the Jhelum river in monsoon flood seen from the air: a wide, fast, muddy brown river about a kilometre across, with wooded islands; on the west bank (LEFT) a big Macedonian camp of tents with campfires; on the east bank (RIGHT) the Indian camp, with war elephants standing in a line along the bank and fires; the first rain begins.

ACTION, SECOND BY SECOND: 0–3 s: the camera flies down the middle of the river. 3–6 s: the elephant line on the right bank comes into view. 6–8 s: rain starts to dimple the water.

CAMERA: Aerial, about 150 m high, 28 mm lens look, angled 30° down, already moving on the first frame: a slow forward flight along the river; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Last dusk light from the LEFT, campfires glowing.

COLOUR GRADE: Monsoon palette: brown water, dark green banks, grey-violet sky. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Rain beginning, mist over the water.

HISTORICAL ACCURACY: Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on the elephant; the tusks may carry plain iron caps. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no bridges, no boats with engines; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Elephants on the RIGHT (east) bank only.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Opens the reconstruction act.

### V20 · scene 49 · priority B · torches and shouting on the bank at night

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Night on the west bank of the Jhelum, 326 BC: Macedonian horsemen ride up and down the bank with blazing torches, shouting and blowing horns; across the dark river, a line of torches and the dark shapes of war elephants move along the far bank to face them.

ACTION, SECOND BY SECOND: 0–3 s: the riders gallop along the bank with torches held high. 3–6 s: across the river the elephants and torches hurry into line. 6–8 s: the riders turn away and the torches move off.

CAMERA: 35 mm lens look, on the bank behind the riders, already moving on the first frame: tracking LEFT with them; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Torchlight only, cold blue night ambient.

COLOUR GRADE: Night palette: blue-black with warm torch accents. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Light rain, torch smoke.

HISTORICAL ACCURACY: Macedonian Companion cavalry, 4th century BC: bronze Boeotian helmets (a rounded crown with a wide, flaring, folded brim), white linen cuirasses with bronze shoulder-pieces, short cloaks in purple, dark red or saffron pinned at the right shoulder, a cornel-wood lance (xyston) about 3.5 metres long with an iron point at each end, and the kopis (a single-edged, forward-curving chopping sword). Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on the elephant; the tusks may carry plain iron caps. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands. Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no close-up faces, no stirrups; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- River between the two groups.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Under the night loops.

### V21 · scene 50 · priority A · the storm crossing

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: The night of the storm, 326 BC: Macedonian soldiers cross the swollen Jhelum in a violent thunderstorm: boats packed with soldiers, rafts of stuffed leather hides, horses swimming with riders holding on to their manes; rain lashing the water.

ACTION, SECOND BY SECOND: 0–3 s: darkness and rain; dark shapes of boats pushing forward. 3–6 s: a lightning flash at about 3.5 s lights everything blue-white for a few frames: boats, rafts, swimming horses. 6–8 s: a second flash at about 7 s; the far bank looms.

CAMERA: 28 mm lens look, low on the water among the boats, already moving on the first frame: moving forward with them; stabilised but rising and falling gently with the water. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Near darkness lit by lightning flashes; one or two shielded lanterns.

COLOUR GRADE: Deep blue-grey night; cold blue-white lightning. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Heavy rain, spray, wind.

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no modern boats, no close-up faces; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Horses swim with their heads above water (four legs if visible).
- Two lightning flashes.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* MORPH in (V21-M).

#### V21-M · the morph into V21 (generate only after I send the two frames)

```
FORMAT: live-action cinematic transition, 16:9, the highest resolution available, 8 seconds, ONE continuous camera move with no cut, no dissolve and no fade.

FIRST FRAME: the attached image 1, exactly as it is: our black-and-white satellite plate of the Jhelum at night in a blue night grade, rain streaks, with a gold route line running upstream and crossing behind a wooded island.
LAST FRAME: the attached image 2, exactly as it is: the first frame of clip V21 (the storm crossing).

WHAT HAPPENS: the camera starts looking straight down at the flat map and dives toward the place where the tokens stand. 0–2 s: the map's thin lines and the colour highlight fade away; the flat grey satellite terrain starts to gain real height: hills swell, rivers and seas become real water, the ground takes on texture. 2–5 s: natural colour bleeds into the terrain from the place of the highlight outward; the small tokens rise and grow into the real people, animals and objects of the last frame, each token becoming the thing it stood for in the same spot; the camera keeps diving and starts to tilt up from looking down toward the horizon. 5–8 s: the camera settles exactly into the position, angle and lens of the last frame, and the scene is fully real, matching image 2 in every detail.

CAMERA: one smooth, continuous, accelerating-then-easing dive and tilt; no shake, no spin, no zoom-burst.

COLOUR GRADE: from the black-and-white map grade at the start to the colour grade of image 2 at the end, changing gradually. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: map lettering, labels or numbers appearing at any point; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Frame 1 is exactly my map frame; the last frame is exactly the clip's first frame.
- No cut or dissolve: one continuous dive.
- No lettering appears at any point.

### V22 · scene 51 · priority B · chest-deep through the second channel

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Dawn after the storm, 326 BC: Macedonian infantry wade through a flooded side channel of the Jhelum chest-deep in fast brown water, holding their small shields and long pikes above their heads; horses swim beside them with only their heads above the water; rain easing; mist.

ACTION, SECOND BY SECOND: 0–3 s: the soldiers push forward against the current. 3–6 s: one man stumbles and is pulled up by the next. 6–8 s: the first men reach shallower water.

CAMERA: 24 mm lens look, the lens just above the water surface, already moving on the first frame: a slow track forward with them; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Grey dawn light from the LEFT.

COLOUR GRADE: Cold grey-brown water, grey sky. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Mist, light rain, spray.

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no close-up faces, no modern gear; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Water at chest height.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Behind the 'छाती तक' cross-section.

### V23 · scene 52 · priority A · the chariots sink in the mud

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: A morning in 326 BC on the muddy plain east of the Jhelum: Indian war chariots (each a big wooden car on two large spoked wheels drawn by FOUR horses, with archers and shield-bearers aboard in white cotton and turbans) charge and bog down: the wheels sink up to their hubs in sticky mud, the horses strain and slip, the men jump down to push.

ACTION, SECOND BY SECOND: 0–3 s: a chariot races in and its wheels start to drag. 3–6 s: the wheels sink to the hubs; the horses strain. 6–8 s: the men leap down into the mud to push.

CAMERA: 35 mm lens look, low beside the wheels, already moving on the first frame: tracking with the chariot and slowing as it slows; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Grey morning light from the LEFT.

COLOUR GRADE: Mud brown, wet grey, white cotton. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Mud spray, puddles, drizzle.

HISTORICAL ACCURACY: Indian chariots of the Punjab, 326 BC: a large, plain wooden car on two big spoked wheels, drawn by FOUR horses side by side, carrying up to six men (two shield-bearers, two archers, two drivers who also fight). No ornate gold, no canopy, no scythes. Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no scythes on the wheels, no blood, no close-up faces; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Four horses per chariot.
- Wheels sink in the mud.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Behind the sinking chariot tokens.

### V24 · scene 54 · priority A · the wall of elephants

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: The battle line at the Hydaspes, 326 BC: on a flat, sandy plain under a grey sky, a long line of war elephants stands spaced about 30 metres apart, with dense Indian infantry with tall bamboo bows in the gaps and behind; the line stretches to both edges of the frame like a city wall with towers; the elephants sway and lift their trunks.

ACTION, SECOND BY SECOND: 0–3 s: the line stands; trunks swing. 3–6 s: one elephant raises its trunk and trumpets. 6–8 s: the whole line takes a step forward.

CAMERA: 85 mm telephoto look from the Macedonian side about 300 m away, already moving on the first frame: a slow sideways track to the RIGHT along the line; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Flat grey overcast light.

COLOUR GRADE: Grey sky, sandy ochre ground, red-and-white caparisons. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Dust, humid haze.

HISTORICAL ACCURACY: Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on the elephant; the tusks may carry plain iron caps. Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no religious symbols on banners or clothes. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft. Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no howdahs, no towers on the elephants, no flags with writing; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Two tusks per elephant, no towers.
- Regular gaps between the elephants.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* DIVE in; the city-wall prop in code follows.

### V25 · scene 56 · priority A · elephants against the pike wall

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: The Hydaspes, 326 BC, in mud and dust: Indian war elephants charge into the Macedonian phalanx, a bristling wall of 6-metre pikes.

ACTION, SECOND BY SECOND: 0–3 s: a big war elephant in a red caparison drives into the wall of pikes; several pikes snap. 3–6 s: it swings its head and trunk and knocks a shield and a soldier backward (he falls, no blood); the soldiers jab with pikes and the mahout clings on. 6–8 s: a second elephant pushes through beside it and the line buckles.

CAMERA: 35 mm lens look, low behind the rear ranks of the phalanx, already moving on the first frame: pushing forward between the pike shafts; smooth. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Grey light with low sun breaking from the LEFT.

COLOUR GRADE: Mud brown, dust gold, red caparison. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Dust, mud spray, flying splinters.

HISTORICAL ACCURACY: Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on the elephant; the tusks may carry plain iron caps. Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft. Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no blood, no gore, no impaled animals, no howdahs, no close-up faces; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Two tusks per elephant.
- No blood or gore.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* MORPH in (V25-M), 3 s used.

#### V25-M · the morph into V25 (generate only after I send the two frames)

```
FORMAT: live-action cinematic transition, 16:9, the highest resolution available, 8 seconds, ONE continuous camera move with no cut, no dissolve and no fade.

FIRST FRAME: the attached image 1, exactly as it is: our black-and-white top-down plan of the battlefield with a green line of elephant tokens meeting a gold block of phalanx tokens, dust sprites over the line.
LAST FRAME: the attached image 2, exactly as it is: the first frame of clip V25 (elephants against the pike wall).

WHAT HAPPENS: the camera starts looking straight down at the flat map and dives toward the place where the tokens stand. 0–2 s: the map's thin lines and the colour highlight fade away; the flat grey satellite terrain starts to gain real height: hills swell, rivers and seas become real water, the ground takes on texture. 2–5 s: natural colour bleeds into the terrain from the place of the highlight outward; the small tokens rise and grow into the real people, animals and objects of the last frame, each token becoming the thing it stood for in the same spot; the camera keeps diving and starts to tilt up from looking down toward the horizon. 5–8 s: the camera settles exactly into the position, angle and lens of the last frame, and the scene is fully real, matching image 2 in every detail.

CAMERA: one smooth, continuous, accelerating-then-easing dive and tilt; no shake, no spin, no zoom-burst.

COLOUR GRADE: from the black-and-white map grade at the start to the colour grade of image 2 at the end, changing gradually. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: map lettering, labels or numbers appearing at any point; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Frame 1 is exactly my map frame; the last frame is exactly the clip's first frame.
- No cut or dissolve: one continuous dive.
- No lettering appears at any point.

---

## 12. जाते-जाते भी (scenes 69–70)

### V26 · scene 70 · priority A · the march through the Gedrosian desert

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Autumn 325 BC, the Gedrosian desert (today's Baluchistan): a long, thinning army column trudges through a sandstorm across dunes and dry gravel plains; soldiers wrap their cloaks over their heads and lean into the wind; exhausted mules and horses; an abandoned cart half buried in sand.

ACTION, SECOND BY SECOND: 0–3 s: the column trudges past. 3–6 s: a gust of sand hides half the column. 6–8 s: the column reappears, thinner.

CAMERA: 50 mm lens look, eye level beside the column, already moving on the first frame: a slow track alongside; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Harsh, hazy sun from the LEFT.

COLOUR GRADE: Bleached pale ochre, washed-out sky. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Blowing sand, heat haze.

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no bodies, no camels, no close-up faces; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- No dead bodies.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Behind the '60 दिन' ticks.

---

## 13. 32 साल (scenes 71–73)

### V27 · scene 71 · priority B · Babylon at night

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Night, June 323 BC, Babylon from the air: the Euphrates cutting through the city, massive mud-brick walls, the stepped ziggurat, the blue Ishtar Gate, flat-roofed houses with lamp-lit courtyards, date palms; torches along the walls; the palace by the river with one lit window.

ACTION, SECOND BY SECOND: 0–3 s: the camera glides over the walls. 3–6 s: it descends toward the palace. 6–8 s: the one lit window grows closer.

CAMERA: Aerial, from about 200 m, 28 mm lens look, already moving on the first frame: a slow descent toward the palace; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Moonlight from the LEFT, warm lamplight in courtyards.

COLOUR GRADE: Blue night with warm amber lamps. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Thin river mist.

HISTORICAL ACCURACY: Babylon in the 4th century BC: massive mud-brick walls, the Ishtar Gate faced with deep-blue glazed bricks bearing rows of yellow-and-white bulls and dragons in low relief, stepped crenellations, the stepped ziggurat Etemenanki, the Euphrates lined with date palms. No domes, no pointed arches, no minarets, no mosques. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no domes, no minarets, no modern lights; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- No domes or minarets.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* DIVE to Babylon.

### V28 · scene 71 · priority A · a single lamp in the dark room

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: A dark royal bedroom in Babylon at night: one bronze oil lamp burns on a stand in the foreground, its flame guttering in a slight draught; light linen curtains move; in soft focus behind, an empty carved bed with rumpled white linen; incense smoke curls. No people.

ACTION, SECOND BY SECOND: 0–3 s: the flame flickers. 3–6 s: the curtain lifts in the draught. 6–8 s: the flame dips low and recovers.

CAMERA: 85 mm lens look, shallow depth of field, already moving on the first frame: a very slow push in toward the flame; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: The lamp only.

COLOUR GRADE: Amber lamplight into deep brown shadow. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Incense smoke.

HISTORICAL ACCURACY: Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no people, no electric light; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- No people.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Before the GPT bed scene.

---

## 14. सबसे ताक़तवर कौन निकला? (scenes 74–80)

### V29 · scene 77 · priority A · Seleucus's army crosses the Indus

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: About 305 BC, the Indus: a Hellenistic army crosses the wide river on a bridge of boats lashed together with planks across them: pikemen with long sarissas, cavalry leading their horses, baggage carts; the far bank is low and green.

ACTION, SECOND BY SECOND: 0–3 s: the column flows onto the bridge. 3–6 s: the boats bob under the weight. 6–8 s: the head of the column reaches the far bank.

CAMERA: Aerial, about 80 m, 35 mm lens look, already moving on the first frame: a slow flight along the bridge; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Afternoon sun from the LEFT.

COLOUR GRADE: Muddy river brown, green banks, bronze glints. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Dust on the banks.

HISTORICAL ACCURACY: Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about 6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no chain mail, no visored helmets, no kettle hats. Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies). Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no modern bridge, no flags with writing; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Boats lashed together; no modern bridge.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* DIVE as the scrubber reads 305 ई.पू.

### V30 · scene 78 · priority A · five hundred elephants

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: About 303 BC: a vast herd of war elephants, hundreds of them, walks in a long column across a golden plain toward the west, each led by a mahout in a white turban sitting on its neck; dust glows in the low sun; a few Mauryan horsemen ride alongside.

ACTION, SECOND BY SECOND: 0–3 s: the head of the column walks toward the camera's left. 3–6 s: more and more elephants appear. 6–8 s: the column stretches to the horizon.

CAMERA: Aerial, 35 mm lens look, already moving on the first frame: a slow pull back and rise from 40 m to 120 m; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Low golden sun from the LEFT.

COLOUR GRADE: Golden dust, grey elephants, white turbans. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Glowing dust.

HISTORICAL ACCURACY: Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on the elephant; the tusks may carry plain iron caps. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft. Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no howdahs, no towers, no close-up faces; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Two tusks each, no towers.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* Behind the '500' elephant chip.

### V31 · scene 79 · priority B · Pataliputra's wooden walls

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: Morning, about 300 BC: the Maurya capital Pataliputra on the south bank of the Ganga: a huge wall of tall wooden posts with wooden watch-towers close together and wide wooden gates, a water-filled moat in front; inside, dense tiled and thatched roofs and a great pillared timber palace; boats on the river.

ACTION, SECOND BY SECOND: 0–3 s: the camera flies along the river. 3–6 s: it turns over the moat toward the wall. 6–8 s: a gate opens and carts move in.

CAMERA: Aerial, 24 mm lens look, already moving on the first frame: a slow curving flight from the river to the wall; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Morning sun from the LEFT.

COLOUR GRADE: Warm wood browns, green river, misty morning. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: River mist.

HISTORICAL ACCURACY: Indian towns of the 4th century BC: houses of mud-brick and rough rubble stone with flat earthen roofs or thatch, wooden beams, balconies and doors, narrow lanes; town walls of mud-brick and stone with wooden palisades and gates. No stone temples, no temple towers, no stupas, no domes, no pointed arches, no minarets, no Mughal or Rajput forts, no glass windows. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no stone walls, no domes, no temples; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Wooden wall with many towers.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* With the GPT plate 76 for the '570 बुर्ज' chips.

### V32 · scene 80 · priority A · the Indian elephants at Ipsus

```
FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no cuts, no dissolves, no fades to black.

SCENE: 301 BC, the battle of Ipsus in Phrygia (central Turkey), a wide grassy plain: a long line of Indian war elephants with red-and-white caparisons and mahouts in white turbans moves forward between two armies and forms a living wall that blocks the enemy cavalry from returning; Hellenistic pikemen on both sides.

ACTION, SECOND BY SECOND: 0–3 s: the elephants advance at a heavy walk. 3–6 s: they halt in a line and lift their trunks. 6–8 s: enemy horsemen pull up short in front of them and turn away.

CAMERA: Aerial, low at about 30 m, 35 mm lens look, already moving on the first frame: a slow lateral flight along the elephant line; stabilised. The camera is already moving on the very first frame and is still moving on the last frame (so the shot can be cut into and out of at any point).

LIGHTING: Afternoon sun from the LEFT.

COLOUR GRADE: Green-gold grass, dust, red caparisons. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

ATMOSPHERE: Dust.

HISTORICAL ACCURACY: Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on the elephant; the tusks may carry plain iron caps. Macedonian Companion cavalry, 4th century BC: bronze Boeotian helmets (a rounded crown with a wide, flaring, folded brim), white linen cuirasses with bronze shoulder-pieces, short cloaks in purple, dark red or saffron pinned at the right shoulder, a cornel-wood lance (xyston) about 3.5 metres long with an iron point at each end, and the kopis (a single-edged, forward-curving chopping sword). Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth only: no saddle frame, no saddle horn, NO STIRRUPS. Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic.

ANATOMY: Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft. Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and one mane; its legs never merge with another horse's legs; the reins run from the bit to the rider's hands. Every person has exactly one head, two arms, two hands with five fingers each, and two legs; fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is different (no copies).

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: no howdahs, no towers, no blood, no close-up faces; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Two tusks each.
- The elephants block the cavalry.
- The camera is moving on the first frame.
- No text, no logo, no recognisable face.

*Use:* MORPH in (V32-M).

#### V32-M · the morph into V32 (generate only after I send the two frames)

```
FORMAT: live-action cinematic transition, 16:9, the highest resolution available, 8 seconds, ONE continuous camera move with no cut, no dissolve and no fade.

FIRST FRAME: the attached image 1, exactly as it is: our black-and-white home map with a long line of small grey elephant tokens marching west across Anatolia toward a pin at Ipsus.
LAST FRAME: the attached image 2, exactly as it is: the first frame of clip V32 (the Indian elephants at Ipsus).

WHAT HAPPENS: the camera starts looking straight down at the flat map and dives toward the place where the tokens stand. 0–2 s: the map's thin lines and the colour highlight fade away; the flat grey satellite terrain starts to gain real height: hills swell, rivers and seas become real water, the ground takes on texture. 2–5 s: natural colour bleeds into the terrain from the place of the highlight outward; the small tokens rise and grow into the real people, animals and objects of the last frame, each token becoming the thing it stood for in the same spot; the camera keeps diving and starts to tilt up from looking down toward the horizon. 5–8 s: the camera settles exactly into the position, angle and lens of the last frame, and the scene is fully real, matching image 2 in every detail.

CAMERA: one smooth, continuous, accelerating-then-easing dive and tilt; no shake, no spin, no zoom-burst.

COLOUR GRADE: from the black-and-white map grade at the start to the colour grade of image 2 at the end, changing gradually. Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no vignette, no lens flare.

PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness.

DO NOT INCLUDE: map lettering, labels or numbers appearing at any point; no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern objects; no music.
```

**Check before you accept:**
- Frame 1 is exactly my map frame; the last frame is exactly the clip's first frame.
- No cut or dissolve: one continuous dive.
- No lettering appears at any point.
