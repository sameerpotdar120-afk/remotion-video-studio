# Russian Empire long-form: GPT image prompts (scenes 3–86)

104 images: 6 character references, then the images scene by scene, then 11 props for the map board.
Napoleon's reference is the NP01 image you already made.

## How to generate (read once)

- **Make the 6 references (R1–R6) first.** Every later image of that person says "Attach R…". Attach that reference
  image and keep the first line of the prompt, so the person keeps the same face and build in every shot.
- **One look for the whole film:** photoreal cinematic painting, muted realistic colours, sharp, high detail, no grain.
  Each prompt names the light direction. Keep it, or the layers of one shot won't match.
- **Layers:** most shots come in 2–4 parts (plate, middle, hero, foreground). The **plate** fills the whole frame. Every
  other part goes on **one plain flat light-grey backdrop** with nothing touching the frame edges. I cut them out and
  build the 2.5D move in code.
- **Portrait cards:** head and shoulders on plain light grey. They rise out of their place on the map.
- **Size:** the largest GPT gives, landscape 16:9 unless noted. I upscale to 4K.
- **No text** in any image: no letters, labels, signatures, logos or watermarks. Any writing on screen I add in code.
  Ask for a retry if an image comes back with writing on it.
- **Name each file by its number** (R1.png, 01.png, 02.png …) and send them in batches by chapter whenever you like.

---

## Character references (generate first; not shown on screen)

### R1: Peter the Great

```
Character reference sheet of Tsar Peter the Great of Russia, photoreal cinematic painting style, on one plain flat light-grey background. Four views side by side: head and shoulders front view at age 25, head and shoulders three-quarter view at age 25, head and shoulders three-quarter view at age 49, and a full-body standing view at age 30.

His appearance: extremely tall (2 metres) and lean, with long arms and big hands but a smallish head; round face, full cheeks, dark brown shoulder-length curly hair of his own (no powdered wig), a thin dark moustache, large dark intense eyes, energetic and impatient expression. At 49 the face is heavier, with lines and a harder look; the moustache is the same.

Clothes, the same in every view: a dark green coat of the Preobrazhensky Guard with red cuffs and lining and brass buttons, a red waistcoat, a white neck cloth, dark breeches, tall black boots, a black tricorne hat held in his hand in the full-body view.

Soft warm light from the left. No text, no labels, no logos, no watermark.
```

### R2: Charles XII of Sweden

```
Character reference sheet of King Charles XII of Sweden, photoreal cinematic painting style, on one plain flat light-grey background. Four views side by side: head and shoulders front view at age 18, head and shoulders three-quarter view at age 18, head and shoulders three-quarter view at age 27, and a full-body standing view at age 20.

His appearance: tall and slim, upright soldier's posture; a long narrow face, clean-shaven, a high forehead, light-brown hair cut short and combed straight back (no wig), large blue eyes, a cool, proud and stubborn expression. At 27 the face is thinner and weather-beaten.

Clothes, the same in every view: a plain dark blue Swedish uniform coat with buff-yellow cuffs and lining and brass buttons, buff leather waistcoat and breeches, a broad black leather sword belt, a long straight sword, very tall heavy black jackboots, plain black gloves. No jewellery, no decorations.

Soft cool light from the left. No text, no labels, no logos, no watermark.
```

### R3: Catherine the Great

```
Character reference sheet of Empress Catherine the Great of Russia, photoreal cinematic painting style, on one plain flat light-grey background. Four views side by side: head and shoulders front view at age 33, head and shoulders three-quarter view at age 33, head and shoulders three-quarter view at age 60, and a full-body standing view at age 33.

Her appearance: medium height, upright and confident; an oval face, fair skin, bright blue eyes, a long straight nose, a small firm mouth with a slight knowing smile, dark-brown hair lightly powdered and drawn back. At 60 she is heavier, with a double chin, white powdered hair and the same sharp eyes.

Clothes at 33 (front, three-quarter and full-body views): the dark green uniform coat of the Preobrazhensky Guard with red collar and cuffs and gold buttons, worn over a riding skirt, a sword at her side, a black tricorne hat trimmed with oak leaves. Clothes at 60: a dark silk court gown with an ermine-trimmed shoulder mantle, no crown.

Soft warm light from the left. No text, no labels, no logos, no watermark.
```

### R4: Alexander I

```
Character reference sheet of Emperor Alexander I of Russia, photoreal cinematic painting style, on one plain flat light-grey background. Three views side by side: head and shoulders front view, head and shoulders three-quarter view, and a full-body standing view, all at age 36.

His appearance: tall, well built and handsome; a gentle oval face, blue eyes, fair curly hair thinning at the top with a receding hairline, short curly fair side-whiskers, clean-shaven chin, a mild, polite, slightly distant expression.

Clothes, the same in every view: a dark green Russian general's uniform coat of 1812 with a high red collar, gold embroidery on the collar and cuffs, heavy gold epaulettes, a light-blue silk sash over the right shoulder, white breeches, tall black boots, a black bicorne hat with white feather trim held in the full-body view.

Soft warm light from the left. No text, no labels, no logos, no watermark.
```

### R5: Mikhail Kutuzov

```
Character reference sheet of the Russian field marshal Mikhail Kutuzov in 1812, aged 67, photoreal cinematic painting style, on one plain flat light-grey background. Three views side by side: head and shoulders front view, head and shoulders three-quarter view, and a full-body seated view.

His appearance: heavy-set and old, a big round body, a broad fleshy face, clean-shaven, thin white hair brushed forward, his right eye half-closed and clouded from an old head wound (no eye patch), the left eye shrewd and tired, a calm, weary, thoughtful expression.

Clothes, the same in every view: a plain dark green Russian general's frock coat of 1812, simple gold epaulettes, a white cap with a red band and a short peak held in his hand or on his knee, dark trousers, black boots.

Soft warm candle-like light from the left. No text, no labels, no logos, no watermark.
```

### R6: Nicholas II

```
Character reference sheet of Emperor Nicholas II of Russia, photoreal cinematic painting style, on one plain flat light-grey background. Three views side by side: head and shoulders front view, head and shoulders three-quarter view, and a full-body standing view, all at age 48.

His appearance: medium height and slim; a neat, short, rounded brown beard and moustache with a little grey in them, short brown hair parted on the left, gentle blue-grey eyes, a quiet, polite, tired expression.

Clothes, the same in every view: a plain khaki-green Russian army field tunic of the First World War with a high collar, colonel's shoulder boards, a single small white enamel cross on the chest, a brown leather belt, dark breeches, tall black boots, a khaki peaked cap held in the full-body view.

Soft light from the left. No text, no labels, no logos, no watermark.
```

---

## Preview (scenes 3–6)

### 01 · scenes 6, 79, 86 · the empty throne: plate

```
Photoreal cinematic painting, wide 16:9. The great throne hall of the Winter Palace in St Petersburg, completely empty, seen straight on from the middle of the hall. At the far end, on a low dais with three red-carpeted steps, stands a single gilded imperial throne with red velvet upholstery, under a tall canopy of red velvet embroidered with a gold double-headed eagle. White marble columns and gilded wall panels on both sides, tall windows on the left letting in long shafts of pale late-afternoon light full of slowly floating dust. The parquet floor shines faintly. No people at all.

Light from the LEFT through the windows, the rest of the hall falling into deep shadow; muted gold, red and cold grey colours, quiet and abandoned. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 02 · scenes 6, 79 · the empty throne: foreground layer

```
Photoreal cinematic painting. A tall gilded bronze candelabrum with burnt-out candles standing beside a heavy red velvet rope on two gilded posts, the rope sagging, a fallen red velvet cushion with gold tassels lying on the floor in front of it. Seen at eye level from close by, as the nearest layer of a palace interior.

Background: one plain flat light-grey backdrop, no floor, no shadow on the backdrop, the whole group inside the frame with space on all sides.

Light from the LEFT, pale late-afternoon light. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 03 · scene 4 · Nicholas II: portrait card

```
Attach R6. Use the attached reference for his face, beard, build and uniform exactly.

Photoreal cinematic painting. Head-and-shoulders portrait of Emperor Nicholas II at age 48, cut off at mid-chest, body turned three-quarters to the left, eyes looking just past the camera, a quiet, tired, distant expression. Khaki First World War tunic with colonel's shoulder boards.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Soft light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

---

## Chapter 1: Khaali gaddi (scenes 7–11)

### 04 · scene 7 · Tsar Feodor I: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of Tsar Feodor I of Russia in 1597, aged 40, cut off at mid-chest, turned three-quarters to the left. A frail, gentle, pious man: a thin pale face, a short sparse light-brown beard, mild sad eyes looking down a little, a faint smile. He wears a heavy gold brocade robe with a high jewelled collar and the Cap of Monomakh: a gold filigree cap rimmed with dark sable fur, topped with a small gold cross.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Soft warm candle-like light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 05 · scene 7 · the Kremlin, January 1598: plate

```
Photoreal cinematic painting, wide 16:9. The Moscow Kremlin at winter dusk in January 1598, seen from across the frozen Moscow river. Long red-brick walls with swallow-tail battlements and squat towers with simple wooden roofs (no tall pointed spires), the tall white Ivan the Great bell tower and the gold onion domes of the cathedrals rising behind the walls. Deep snow, the frozen river in front. A long funeral procession of tiny dark figures carrying torches crosses the ice toward the walls. Smoke from chimneys, a few crows in a grey-violet sky.

Light: the last cold light low on the LEFT horizon, warm torch points below. Muted cold blues and greys with small warm accents. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 06 · scene 7 · the funeral bell: foreground layer

```
Photoreal cinematic painting. A large old bronze church bell hanging from a thick dark wooden beam, caught mid-swing, the bell rope pulled taut and going out of frame at the bottom, a little snow on the top of the beam. Seen from close below at a slight angle, as the nearest layer of a winter scene.

Background: one plain flat light-grey backdrop, no shadow on the backdrop; the beam and bell inside the frame with space around them (only the rope may leave the bottom edge).

Light: cold dusk light from the LEFT with a warm torch glow on the right side of the bell. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 07 · scene 8 · the False Dmitry: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of the pretender known as the False Dmitry I in 1605, aged about 24, cut off at mid-chest, turned three-quarters to the right. A young man with a broad round face, no beard and no moustache, reddish-brown hair cut short, a wart on the right side of his nose and another on his forehead, quick sly eyes, a confident half-smile. He wears a rich dark red Polish-style żupan coat with gold buttons and a fur-trimmed cloak over one shoulder.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Soft light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 08 · scene 9 · Poles in the Kremlin, 1611: plate

```
Photoreal cinematic painting, wide 16:9. Inside the Moscow Kremlin in winter 1611, held by a Polish garrison. A snowy square between white-stone cathedrals with gold domes; Polish soldiers in long coats and fur caps standing around campfires, horses tied at posts, stacked lances, a few barrels and supply sledges. The mood is tense and grey; Muscovite townspeople are absent.

Light: grey overcast winter light from the LEFT, warm campfire glow. Muted cold colours. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 09 · scene 9 · Polish winged hussar: hero layer

```
Photoreal cinematic painting. A Polish winged hussar officer of 1610 on a dark bay horse, standing still, three-quarter side view, the horse facing the right of the frame. Polished steel breastplate and lobster-tail helmet, a leopard skin over one shoulder, a tall curved wooden frame of eagle feathers rising from the back of the saddle like wings, a long lance with a red and white pennant held upright, a curved sabre at his hip. Stern face under the helmet, a long moustache.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole horse, rider and lance inside the frame with space on all sides.

Light: grey winter light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 10 · scene 10 · Minin and Pozharsky: portrait card (two people)

```
Photoreal cinematic painting. A double head-and-shoulders portrait, cut off at mid-chest, of the two leaders of the Russian people's militia of 1612, standing side by side. On the left: Kuzma Minin, a merchant from Nizhny Novgorod, about 50, a broad face with a long full greyish-brown beard, wearing a long dark red woollen kaftan and a fur hat, one hand raised as if calling people. On the right: Prince Dmitry Pozharsky, about 34, a short dark beard, wearing a steel helmet with a spike and a mail shirt under a dark cloak, a serious determined face. Both look slightly to the left.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the busts.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 11 · scene 11 · the coronation, 1613: plate

```
Photoreal cinematic painting, wide 16:9. The interior of the Dormition Cathedral in the Moscow Kremlin in July 1613: tall painted pillars, walls covered in dark gold icons and frescoes of saints, a towering golden iconostasis at the far end, hundreds of thin candles burning, incense smoke hanging in the air and catching light from high narrow windows. The floor in front is empty (people are separate layers).

Light: warm candlelight and a few shafts of daylight from high windows on the LEFT. Deep golds and dark browns. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 12 · scene 11 · boyars and clergy: middle layer

```
Photoreal cinematic painting. A group of eight to ten Russian boyars and Orthodox clergy of 1613 seen from behind and the side, all looking toward the right of the frame: boyars in long gold and dark red brocade robes and tall cylindrical sable fur hats, two priests in gold vestments, one holding a tall candle, one bishop in a white rounded hat. Faces mostly turned away.

Background: one plain flat light-grey backdrop, no floor, no shadow on it, the whole group inside the frame with space on all sides.

Light: warm candlelight from the LEFT. Muted rich colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 13 · scene 11 · Michael Romanov crowned: hero layer

```
Photoreal cinematic painting. Michael Romanov, the new Tsar of Russia, aged 17, standing at his coronation in 1613, full figure, three-quarter view facing the left of the frame. A thin, pale, nervous young man with a boyish face, the first soft hair of a moustache, dark hair to the ears. He wears a heavy long gold brocade robe with a wide jewelled collar, the Cap of Monomakh (a gold filigree cap rimmed with dark sable fur, topped with a small cross), and holds a gold sceptre in his right hand and a gold orb in his left. The robe is almost too big for him.

Background: one plain flat light-grey backdrop, no floor, no shadow on it, the whole figure inside the frame with space on all sides.

Light: warm candlelight from the LEFT. Muted rich golds, sharp, high detail, no grain. No text, no logos, no watermark.
```

---

## Chapter 2: Samundar nahi (scenes 12–18)

### 14 · scene 14 · the 1649 law scroll: prop

```
Photoreal close-up, seen from above at about 45 degrees. A very long old paper scroll, partly unrolled across the frame in loose curves, the rest still rolled in a thick roll at the right. The paper is yellowed and slightly wrinkled, covered with dense rows of handwritten dark-brown ink script that is too small and blurred to read, with a few red ink capital marks. A heavy dark red wax seal on a cord hangs from the unrolled end.

Background: one plain flat light-grey backdrop, no table, no shadow on it, the whole scroll inside the frame with space around it.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No readable text, no logos, no watermark.
```

### 15 · scene 14 · the serf village: plate

```
Photoreal cinematic painting, wide 16:9. A Russian village in spring 1649: a few grey log huts with thatched roofs, a muddy track, ploughed black fields stretching to a birch forest, peasants far away ploughing with a wooden plough behind a thin horse. On a low hill at the right stands the landowner's larger wooden manor house with a fence. Grey clouds, a little sun breaking through.

Light: low soft morning light from the LEFT. Muted earthy browns and greens. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 16 · scene 14 · peasant man and woman: foreground layer

```
Photoreal cinematic painting. A Russian peasant man and woman of 1649 standing side by side, full figures, three-quarter view facing the right, heads lowered. The man has a long untidy beard, a coarse linen shirt with a rope belt, bark-woven shoes with cloth leg wrappings, and holds a wooden hoe. The woman wears a long dark linen dress, a headscarf tied under the chin, and holds a sickle. Tired, resigned faces, dirty hands.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, both figures inside the frame with space on all sides.

Light: low soft morning light from the LEFT. Muted earthy colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

---

## Chapter 3: Peter (scenes 19–30)

### 17 · scene 19 · Voronezh shipyard, 1696: plate

```
Photoreal cinematic painting, wide 16:9. A river shipyard at Voronezh in winter 1696: the frozen Voronezh river, a row of half-built wooden galleys and one larger sailing ship on timber slipways along the bank, their raw ribs showing, scaffolding, piles of fresh logs and planks, steam and smoke from tar pots and forges, hundreds of tiny workers. Snow on the ground, a pale sky.

Light: cold low winter sun from the LEFT, warm forge glow. Muted wood browns and snowy greys. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 18 · scene 19 · shipwrights with a beam: middle layer

```
Photoreal cinematic painting. Six Russian shipwrights of 1696 carrying a long heavy timber beam on their shoulders, walking to the right, full figures, side view. Rough sheepskin coats and fur caps, beards, straining faces, breath visible in the cold, one man shouting.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole group and beam inside the frame with space on all sides.

Light: low winter sun from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 19 · scene 19 · young Peter at the shipyard: hero layer

```
Attach R1. Use the attached reference for his face, height, hair and build exactly (age 24).

Photoreal cinematic painting. Tsar Peter the Great at 24 at his shipyard, full figure, standing three-quarter view facing the right, very tall, one foot on a log, an axe in his right hand resting on his shoulder, looking up at the ships with a hungry, excited expression. He has thrown off the uniform coat: a plain white linen shirt with rolled sleeves, a red waistcoat, dark breeches, tall black boots, wood shavings on his clothes.

Background: one plain flat light-grey backdrop, no ground except the log, no shadow on the backdrop, the whole figure inside the frame with space on all sides.

Light: low winter sun from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 20 · scene 20 · the Amsterdam shipyard, 1697: plate

```
Photoreal cinematic painting, wide 16:9. The Dutch East India Company shipyard in Amsterdam in autumn 1697: a huge wooden sailing ship hull on the slipway with scaffolding around it, a forest of masts in the harbour behind, brick warehouses with stepped gables, two windmills on the far bank, grey water, gulls. Workers busy everywhere, small.

Light: soft overcast daylight from the LEFT. Muted Dutch greys, browns and brick reds. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 21 · scene 20 · Dutch shipwrights: middle layer

```
Photoreal cinematic painting. Four Dutch shipwrights of 1697 working on a section of a curved wooden ship's rib on trestles, side view, full figures: wide-brimmed felt hats and woollen caps, loose shirts, leather aprons, baggy breeches, one sawing, one with a mallet and chisel, one carrying a plank, one older master pointing.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, everything inside the frame with space on all sides.

Light: soft daylight from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 22 · scene 20 · Peter the carpenter: hero layer

```
Attach R1. Use the attached reference for his face, height, hair and build exactly (age 25).

Photoreal cinematic painting. Peter the Great at 25 working in disguise as a ship's carpenter in Amsterdam, full figure, three-quarter view facing the left, very tall and towering, carrying a long plank on his left shoulder and holding an adze in his right hand, a focused, cheerful face. Dressed as a simple Dutch worker: a plain red woollen jacket, a loose white shirt, a leather apron, wide grey breeches, a plain dark woollen cap, worn shoes.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole figure and plank inside the frame with space on all sides.

Light: soft daylight from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 23 · scene 22 · Narva in the blizzard, 1700: plate

```
Photoreal cinematic painting, wide 16:9. The Russian siege lines outside Narva on 30 November 1700 during a violent snowstorm: long earth ramparts and wooden palisades, Russian tents and cannons half buried in snow, the stone fortress of Narva with its tall tower faint in the distance, and snow blowing hard from the LEFT straight into the Russian lines. Dark grey sky, visibility very low, small dark figures of Russian soldiers huddled behind the walls.

Light: dull grey storm light from the LEFT, blowing snow streaks. Cold blue-grey colours. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 24 · scene 22 · Swedish infantry attacking: middle layer

```
Photoreal cinematic painting. A line of ten to twelve Swedish infantry of 1700 charging to the right through deep snow, full figures, three-quarter side view, muskets with fixed bayonets lowered: dark blue coats with yellow cuffs, yellow-buff breeches, black tricorne hats, white cross-belts, snow on their shoulders, mouths open shouting. Ordinary soldiers.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole line inside the frame with space on all sides.

Light: grey storm light from the LEFT, snowflakes on the figures. Muted cold colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 25 · scene 22 · Charles XII at Narva: hero layer

```
Attach R2. Use the attached reference for his face, build, hair and uniform exactly (age 18).

Photoreal cinematic painting. King Charles XII of Sweden at 18 at the battle of Narva, on a rearing dark brown horse, full figure of horse and rider, three-quarter view facing the right, his long sword raised forward, snow whipping past him, a fierce eager face, no hat, hair blown back. Plain dark blue uniform coat with buff cuffs, tall jackboots in the stirrups.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole horse and rider inside the frame with space on all sides.

Light: grey storm light from the LEFT, snow on his shoulders. Muted cold colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 26 · scene 24 · founding St Petersburg, 1703: plate

```
Photoreal cinematic painting, wide 16:9. The marshy delta of the Neva river in May 1703: flat wet land, reeds and pools of water, a wide grey river, and on a small island a new fortress being built of earth ramparts and timber, thousands of tiny workers carrying earth in baskets and on their backs, wooden piles being driven, smoke from fires, a few small ships in the river. Low clouds, misty air.

Light: soft grey daylight from the LEFT. Muted greys, greens and mud browns. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 27 · scene 24 · Peter on the marsh: hero layer

```
Attach R1. Use the attached reference for his face, height, hair and build exactly (age 31).

Photoreal cinematic painting. Peter the Great at 31 standing on wet planks in a marsh, full figure, three-quarter view facing the right, his right arm stretched out pointing forward, his left hand holding a rolled paper plan, a determined, visionary face. Dark green Preobrazhensky coat with red cuffs, mud on his tall boots, the coat flapping in the wind, no hat.

Background: one plain flat light-grey backdrop, nothing but the planks under his feet, no shadow on the backdrop, the whole figure inside the frame with space on all sides.

Light: soft grey daylight from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 28 · scene 25 · Hetman Mazepa: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of Ivan Mazepa, Hetman of the Cossacks, in 1708, aged about 69, cut off at mid-chest, turned three-quarters to the right. An old, shrewd, proud man: grey hair cut short, a long drooping grey moustache, no beard, deep lines, narrow clever eyes. He wears a dark red żupan with gold buttons under a fur-lined cloak, a tall dark fur hat, and holds a gold hetman's mace (bulava) against his chest.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 29 · scene 26 · Poltava, 1709: plate

```
Photoreal cinematic painting, wide 16:9. The battlefield of Poltava on the morning of 8 July 1709: open steppe with dry summer grass, Russian earthwork redoubts and long lines of green-coated Russian infantry and cannons in the middle distance, thick white gunpowder smoke drifting across the field, the town of Poltava far behind on a hill. A hot hazy sky.

Light: low early-morning sun from the LEFT shining through the smoke. Muted dusty golds and greys. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 30 · scene 26 · Charles XII on the stretcher: hero layer

```
Attach R2. Use the attached reference for his face, build and uniform exactly (age 27).

Photoreal cinematic painting. King Charles XII, wounded in the foot, lying half-raised on a wooden stretcher carried by four Swedish guardsmen in dark blue coats and tricornes, side view, moving to the left. His left foot is bandaged and bloody, his sword lies across his legs, his face is pale, thin and angry but still giving orders, one arm pointing. Smoke residue on the soldiers' coats.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole group inside the frame with space on all sides.

Light: low morning sun from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 31 · scene 26 · the fallen drum: foreground layer

```
Photoreal cinematic painting. A broken Swedish army drum with a blue painted shell lying on its side in trampled dry grass, next to a fallen musket and a torn blue and yellow regimental flag on a broken pole, the flag cloth crumpled with no writing on it. Seen at ground level from close by, as the nearest layer of a battlefield.

Background: one plain flat light-grey backdrop above and around the grass strip, no shadow on it, everything inside the frame with space at the sides and top.

Light: low morning sun from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 32 · scene 27 · the Ottoman camp on the Prut, 1711: plate

```
Photoreal cinematic painting, wide 16:9. The huge Ottoman army camp on the river Prut in July 1711: a sea of white, red and green tents across a river valley, horse lines, cavalry riding between the tents, banners on tall poles with no writing, cannons in a line facing a small hilly area in the distance where the Russian army is trapped behind a thin line of carts. Hot summer haze.

Light: strong afternoon sun from the LEFT. Warm muted colours. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 33 · scene 27 · Ottoman cannon and gunners: foreground layer

```
Photoreal cinematic painting. A large bronze Ottoman cannon of 1711 on a wooden carriage, side view, with three Janissary gunners in long coats and tall white felt caps standing beside it, one holding a burning match, one carrying a cannonball. Faces seen from the side.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, everything inside the frame with space on all sides.

Light: strong afternoon sun from the LEFT. Warm muted colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 34 · scene 29 · St Petersburg, 1721: plate

```
Photoreal cinematic painting, wide 16:9. St Petersburg in October 1721, a young city: the Peter and Paul Fortress with its tall thin golden spire across the wide grey Neva, new stone and timber buildings along the embankment, ships with flags in the river, a large crowd of tiny people on the near bank, cannon smoke from the fortress walls firing a salute.

Light: crisp autumn sun from the LEFT. Muted golds, greys and river blues. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 35 · scene 29 · Peter the Emperor: hero layer

```
Attach R1. Use the attached reference for his face, height, hair and build exactly (age 49).

Photoreal cinematic painting. Peter the Great at 49 proclaimed Emperor, full figure, standing three-quarter view facing the left, very tall, chin raised, a heavy, proud, worn face. Dark green Preobrazhensky coat with red cuffs, a light-blue silk sash across the chest, an ermine-lined imperial mantle of gold brocade over his shoulders, one hand on the hilt of his sword, black boots.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole figure inside the frame with space on all sides.

Light: crisp autumn sun from the LEFT. Muted rich colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 36 · scene 30 · the city on bones: plate

```
Photoreal cinematic painting, wide 16:9. A grey marsh at the edge of the new St Petersburg in rain, 1710s: hundreds of tiny exhausted workers in rags driving wooden piles into the mud with heavy mallets and ropes, standing up to their knees in black water, a line of simple wooden grave crosses leaning at the edge of the marsh, half-built stone buildings in the mist behind them.

Light: dim grey rain light from the LEFT. Cold, muted, gloomy greys and browns. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 37 · scene 30 · the exhausted worker: foreground layer

```
Photoreal cinematic painting. A Russian forced labourer of the 1710s sitting slumped in the mud against a wooden pile, full figure, side view facing the right: a thin man with a matted beard, a torn sackcloth shirt soaked with rain, bare feet in mud, a heavy wooden mallet lying beside him, his face turned down in exhaustion.

Background: one plain flat light-grey backdrop, nothing but the pile and a little mud under him, no shadow on the backdrop, inside the frame with space on all sides.

Light: dim grey rain light from the LEFT. Cold muted colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

---

## Chapter 4: Catherine (scenes 31–38)

### 38 · scene 32 · the coup, June 1762: plate

```
Photoreal cinematic painting, wide 16:9. A large square in front of a baroque palace in St Petersburg at dawn on 9 July 1762: rows of Russian Guard soldiers in dark green coats with red cuffs and black tricornes cheering, raising their hats on their bayonets, officers on horseback, townspeople running to watch, morning mist over the square.

Light: early morning sun from the LEFT, long shadows. Muted greens, golds and pale blues. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 39 · scene 32 · cheering guardsmen: middle layer

```
Photoreal cinematic painting. A group of eight Russian Guard soldiers of 1762 cheering, full figures, three-quarter view facing the right: dark green coats with red cuffs, red waistcoats, black tricornes held up high on their muskets and bayonets, mouths open, excited faces.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole group inside the frame with space on all sides.

Light: early morning sun from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 40 · scene 32 · Catherine on horseback: hero layer

```
Attach R3. Use the attached reference for her face, build, hair and uniform exactly (age 33).

Photoreal cinematic painting. Catherine at 33 riding at the head of the Guard on the day she took the throne, on a light-grey horse, full figure of horse and rider, three-quarter view facing the right, sitting astride in the dark green Preobrazhensky uniform with red cuffs, a black tricorne with oak leaves, her drawn sword raised in her right hand, a calm triumphant face, the horse stepping forward.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole horse and rider inside the frame with space on all sides.

Light: early morning sun from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 41 · scene 32 · Peter III: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of Emperor Peter III of Russia in 1762, aged 34, cut off at mid-chest, turned three-quarters to the right. A thin, narrow face with a long nose, faint pockmarks, a weak chin, a nervous sulky expression, a white powdered wig with side curls. He wears a tight Prussian-style dark blue uniform coat with red facings and silver buttons.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 42 · scene 33 · Pyotr Rumyantsev: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of the Russian general Pyotr Rumyantsev in 1770, aged 45, cut off at mid-chest, turned three-quarters to the left. A large, strong man with a broad, confident face, a firm jaw, clean-shaven, a white powdered wig. He wears a dark green general's uniform coat with red facings, gold braid and a gold-embroidered collar, a steel breastplate gorget at the throat.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 43 · scene 36 · Sevastopol, 1783: plate

```
Photoreal cinematic painting, wide 16:9. The deep bay of Sevastopol in Crimea in 1783 when it was founded: a long natural harbour with white limestone cliffs and dry green hills, a squadron of Russian sailing warships at anchor with their sails furled, a few new wooden buildings and stone foundations going up on the shore, small boats rowing between the ships, a calm blue-green sea.

Light: bright late-afternoon sun from the LEFT. Muted warm colours. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 44 · scene 36 · anchor on the shore: foreground layer

```
Photoreal cinematic painting. A big black iron ship's anchor lying on white limestone rocks with a thick coil of tarred rope beside it and two wooden barrels, seen at ground level from close by, as the nearest layer of a harbour scene.

Background: one plain flat light-grey backdrop, no shadow on it, everything inside the frame with space at the sides and top.

Light: bright late-afternoon sun from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 45 · scene 38 · Catherine the Great at 60: portrait card

```
Attach R3. Use the attached reference for her face exactly (age 60).

Photoreal cinematic painting. Head-and-shoulders portrait of Catherine the Great at 60, cut off at mid-chest, turned three-quarters to the left, a heavier face with white powdered hair, the same sharp blue eyes, a confident, slightly amused expression. A dark silk court gown with an ermine-trimmed mantle on her shoulders, a light-blue sash, no crown.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted rich colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

---

## Chapter 5: Cossacks and Napoleon (scenes 39–47)

### 46 · scene 39 · Paul I: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of Emperor Paul I of Russia in 1800, aged 46, cut off at mid-chest, turned three-quarters to the right. A short man with a pale face, a very short upturned snub nose, large prominent eyes, thin lips, a stiff, suspicious expression, a white powdered wig with a short tied queue. He wears a tight dark green Prussian-style uniform coat with red collar and cuffs, a white cross-shaped order on a ribbon at his neck (no writing).

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 47 · scene 40 · the castle at night, March 1801: plate

```
Photoreal cinematic painting, wide 16:9. A long, dark corridor inside St Michael's Castle in St Petersburg at night in March 1801: high vaulted ceiling, marble floor, a few candles in wall sconces, tall dark doors at the end of the corridor, one door slightly open with a thin line of warm light. No people (they are a separate layer). Deep shadows, a tense, silent atmosphere.

Light: warm candlelight from the LEFT, everything else in cold blue darkness. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 48 · scene 40 · the conspirators: middle layer

```
Photoreal cinematic painting. Five Russian officers of 1801 walking quickly to the right in a tight group, seen from behind and the side, faces hidden in shadow or turned away: long dark greatcoats over uniforms, tricorne hats, one holding a candle, one with a drawn sword held low, one looking back over his shoulder.

Background: one plain flat light-grey backdrop, no floor, no shadow on it, the whole group inside the frame with space on all sides.

Light: warm candlelight from the LEFT, the rest in shadow. Muted dark colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 49 · scene 41 · Alexander I: portrait card

```
Attach R4. Use the attached reference for his face, hair and uniform exactly.

Photoreal cinematic painting. Head-and-shoulders portrait of Emperor Alexander I at age 35, cut off at mid-chest, turned three-quarters to the right, a calm, polite, unreadable expression. Dark green general's uniform with a high red collar, gold epaulettes and a light-blue sash.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 50 · scene 44 · the hut at Fili, 1812: plate

```
Photoreal cinematic painting, wide 16:9. The inside of a Russian peasant log hut (izba) at Fili, near Moscow, in the evening of 13 September 1812: dark log walls, a small icon corner with a red oil lamp, a big white clay stove at the right, a rough wooden table in the middle covered with a large hand-drawn military map, a few candles on the table, one small window with the dusk outside. No people (they are separate layers).

Light: warm candlelight from the LEFT on the table, the corners in deep shadow. Warm browns and amber. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 51 · scene 44 · the generals: middle layer

```
Photoreal cinematic painting. A group of six Russian generals of 1812 standing and leaning around an unseen table, seen from the side and slightly behind, faces in shadow or partly turned away, all looking down toward the left: dark green uniforms with red collars, gold epaulettes, sashes, one with his arms folded, one leaning on both fists, one pointing down, one rubbing his forehead. A tense argument.

Background: one plain flat light-grey backdrop, no floor, no shadow on it, the whole group inside the frame with space on all sides.

Light: warm candlelight from the LEFT. Muted dark colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 52 · scene 44 · Kutuzov decides: hero layer

```
Attach R5. Use the attached reference for his face, damaged right eye, build and uniform exactly.

Photoreal cinematic painting. Field Marshal Kutuzov at 67 sitting heavily on a simple wooden bench, full figure, three-quarter view facing the right, leaning forward with one elbow on his knee, his white cap in his hand, head lowered, the good eye looking down at an unseen map, a heavy, sad, decided face. Plain dark green frock coat with gold epaulettes.

Background: one plain flat light-grey backdrop, nothing but the bench, no shadow on the backdrop, the whole figure inside the frame with space on all sides.

Light: warm candlelight from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 53 · scene 45 · a Kremlin room on fire night: plate

```
Photoreal cinematic painting, wide 16:9. A grand room inside the Kremlin palace at night in September 1812: tall arched windows on the right side of the room glowing bright orange from a huge fire outside, the glass showing burning roofs and smoke, the orange light falling across a polished floor, gilded chairs and a dark painted ceiling. No people (they are a separate layer).

Light: the only light is the orange firelight coming from the RIGHT through the windows; the rest of the room is in deep blue shadow. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 54 · scene 45 · Napoleon at the window: hero layer

```
Attach NP01 (the Napoleon reference). Use the attached reference for his face, build, hair and uniform exactly.

Photoreal cinematic painting. Napoleon Bonaparte standing alone in a dark room looking out of a window at a burning city, full figure, seen from behind and three-quarter, facing the right, hands clasped behind his back, his face half lit, grim and shaken. Grey greatcoat open over the dark green uniform, no hat, tall black boots.

Background: one plain flat light-grey backdrop, no floor, no shadow on it, the whole figure inside the frame with space on all sides.

Light: strong orange firelight from the RIGHT on his face and coat, the rest of him in shadow. Muted colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 55 · scene 47 · Paris, 31 March 1814: plate

```
Photoreal cinematic painting, wide 16:9. A wide Paris boulevard on 31 March 1814: tall pale stone buildings with balconies, crowds of Parisians lining both sides of the street and leaning from windows to watch, some waving white handkerchiefs, bare spring trees, the street in the middle empty (the riders are a separate layer).

Light: bright spring sun from the LEFT. Muted pale stone colours. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 56 · scene 47 · Alexander I rides into Paris: hero layer

```
Attach R4. Use the attached reference for his face, hair and uniform exactly.

Photoreal cinematic painting. Emperor Alexander I riding into Paris at the head of his troops on a light-grey horse, full figure of horse and rider, three-quarter view facing the right, smiling and raising his bicorne hat to the crowd. Behind him, slightly smaller, three Russian officers and two Cossacks on horseback with tall lances and fur caps.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole group of riders inside the frame with space on all sides.

Light: bright spring sun from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

---

## Chapter 6: Crimea and 1861 (scenes 48–54)

### 57 · scene 49 · Nicholas I: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of Emperor Nicholas I of Russia in 1853, aged 57, cut off at mid-chest, turned three-quarters to the left. A very tall, rigid man with a long stern face, a high receding hairline, short side-whiskers joined to a thick moustache, cold grey eyes, a hard, commanding expression. A dark green Russian general's uniform with a high red collar, gold epaulettes and gold embroidery.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 58 · scene 50 · the siege of Sevastopol: plate

```
Photoreal cinematic painting, wide 16:9. The siege of Sevastopol in 1855 seen from behind the Russian lines: zig-zag earth trenches and a big earth bastion with cannons, burnt houses and broken church domes of the city behind, thick grey smoke rising, shell bursts far off on the enemy hills, a grey sea on the horizon.

Light: hazy grey daylight from the LEFT through smoke. Muted greys and browns. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 59 · scene 50 · Russian soldiers in the trench: middle layer

```
Photoreal cinematic painting. Six Russian infantrymen of 1855 crouching and standing in a line, side view facing the right, as if behind a trench wall: long grey greatcoats, flat peaked caps, old smoothbore muskets with bayonets, worn boots, dirty tired faces, one man reloading with a ramrod, one looking over the top.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole group inside the frame with space on all sides.

Light: hazy daylight from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 60 · scene 50 · gabions and cannonballs: foreground layer

```
Photoreal cinematic painting. A short section of a trench wall made of three tall woven wicker baskets (gabions) filled with earth, sandbags piled between them, a small heap of black iron cannonballs and a broken musket in front. Seen at eye level from close by, as the nearest layer of a siege scene.

Background: one plain flat light-grey backdrop, no shadow on it, everything inside the frame with space at the sides and top.

Light: hazy daylight from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 61 · scene 53 · Alexander II: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of Emperor Alexander II of Russia in 1861, aged 42, cut off at mid-chest, turned three-quarters to the right. A tall man with a long face, a receding hairline, thick brown side-whiskers joined to a full moustache, a clean-shaven chin, mild blue eyes, a serious, decent expression. A dark blue-green general's uniform with a high collar, gold epaulettes and a light-blue sash.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 62 · scene 53 · the village square, March 1861: plate

```
Photoreal cinematic painting, wide 16:9. A Russian village square in March 1861: melting snow and mud, a white church with a green onion dome at the left, grey log houses, a large crowd of peasant men, women and old people in sheepskin coats and headscarves gathered in front of the church steps, caps in their hands, all facing the steps on the left. Bare birch trees, a pale spring sky.

Light: soft early-spring sun from the LEFT. Muted earthy colours. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 63 · scene 53 · the priest reads the manifesto: hero layer

```
Photoreal cinematic painting. An Orthodox village priest of 1861 standing on stone church steps reading aloud from a large printed sheet of paper held in both hands, full figure, three-quarter view facing the right: a long grey beard, a black cassock, a tall black hat, a silver cross on his chest, a solemn moved face. The paper shows only blurred unreadable lines.

Background: one plain flat light-grey backdrop, nothing but the steps under his feet, no shadow on the backdrop, inside the frame with space on all sides.

Light: soft spring sun from the LEFT. Muted realistic colours, sharp, high detail, no grain. No readable text, no logos, no watermark.
```

---

## Chapter 7: South, East, India (scenes 55–60)

### 64 · scene 55 · Imam Shamil: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of Imam Shamil, leader of the mountain peoples of the North Caucasus, around 1859, aged about 62, cut off at mid-chest, turned three-quarters to the left. A tall, lean, dignified man with a long dark beard, a strong straight nose, deep calm eyes, a stern expression. He wears a tall white sheepskin hat (papakha) wrapped with a white cloth, a dark Circassian coat (cherkeska) with rows of cartridge holders across the chest, and a dagger at his belt.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 65 · scene 56 · Samarkand, 1868: plate

```
Photoreal cinematic painting, wide 16:9. The Registan square in Samarkand in 1868: the three great madrasas with their huge tiled portals and turquoise domes, faded and partly worn, a dusty open square, local people and camels at the edges, and a column of Russian soldiers in white summer tunics and white caps with neck flaps marching across the square with rifles on their shoulders.

Light: hard bright afternoon sun from the LEFT, dust in the air. Warm muted sand and turquoise colours. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 66 · scene 56 · Russian soldiers in Central Asia: foreground layer

```
Photoreal cinematic painting. Four Russian soldiers of the 1860s Central Asian campaigns standing in a loose group, full figures, side view facing the right: white linen summer tunics, white caps with a white cloth flap covering the neck, red leather trousers tucked into tall boots, rifles at rest, sunburnt bearded faces, one drinking from a canteen.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole group inside the frame with space on all sides.

Light: hard afternoon sun from the LEFT. Warm muted colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 67 · scene 59 · Vladivostok in the 1860s: single shot

```
Photoreal cinematic painting, wide 16:9. The new Russian port of Vladivostok in the late 1860s on the Golden Horn bay: a deep blue bay surrounded by steep green wooded hills, a handful of wooden houses, warehouses and a small wooden church on the slope, a wooden pier, two Russian sailing-and-steam warships at anchor with smoke from their funnels, small boats.

Light: clear morning sun from the LEFT. Cool muted blues and greens. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 68 · scene 60 · the Alaska payment: prop

```
Photoreal close-up, seen from above at about 30 degrees. An old engraved paper bank warrant from 1868, slightly yellowed, with decorative engraved borders and ornaments, a printed seal, and a few handwritten ink signature strokes that are not readable, lying slightly curled. The text areas are blank or blurred (no readable words or numbers).

Background: one plain flat light-grey backdrop, no table, no shadow on it, the whole paper inside the frame with space around it.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No readable text or numbers, no logos, no watermark.
```

---

## Chapter 8: The peak and Japan (scenes 61–69)

### 69 · scene 62 · the census taker, 1897: single shot

```
Photoreal cinematic painting, wide 16:9. Inside a Russian peasant log hut in January 1897: a young census taker in a dark wool coat and cap sits at a wooden table writing in a large ledger by the light of a kerosene lamp; across the table a peasant family stands watching: a bearded father, a mother in a headscarf, an old grandmother and four children of different sizes. A big white stove, an icon corner, frost on the small window.

Light: warm kerosene lamplight from the LEFT, cold blue light from the window. Muted warm browns. Photoreal cinematic painting, sharp, high detail, no grain. No readable text, no logos, no watermark.
```

### 70 · scene 64 · Port Arthur, 1903: single shot

```
Photoreal cinematic painting, wide 16:9. The Russian naval base of Port Arthur in Manchuria in 1903, seen from a hill above the harbour: a narrow harbour entrance between bare brown hills, Russian battleships and cruisers in their white peacetime paint with yellow funnels at anchor in the inner harbour, a small town of stone buildings, cranes and coal sheds on the quay, forts on the hilltops.

Light: clear cold autumn sun from the LEFT. Muted browns, greys and steel blues. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 71 · scene 66 · Palace Square, 22 January 1905: plate

```
Photoreal cinematic painting, wide 16:9. Palace Square in St Petersburg on the snowy morning of 22 January 1905: the long red-brown facade of the Winter Palace across the back, the tall stone column in the middle of the square, deep trampled snow, and a long line of Imperial Guard soldiers in dark greatcoats drawn up across the square in front of the palace. Grey frozen sky, breath in the air.

Light: cold flat winter light from the LEFT. Muted reds, greys and snowy whites. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 72 · scene 66 · soldiers raise their rifles: middle layer

```
Photoreal cinematic painting. A line of eight Russian Imperial Guard soldiers of 1905 seen from behind and slightly to the side, raising their rifles to their shoulders and aiming to the right: long dark grey greatcoats, black fur caps, white belts, an officer at the end with a raised sword. Faces not visible.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole line inside the frame with space on all sides.

Light: cold flat winter light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 73 · scene 66 · the workers' march: foreground layer

```
Photoreal cinematic painting. A dense crowd of St Petersburg workers and their families walking toward the right in the snow on 22 January 1905, seen from the side and slightly behind: men in heavy winter coats and caps holding them in their hands, women in shawls, a few children, an old man carrying a large church icon, two church banners on poles with painted saints (no writing). Peaceful, hopeful faces, snow on their shoulders.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole crowd inside the frame with space at the top and sides.

Light: cold winter light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 74 · scene 69 · the first Duma, 1906: single shot

```
Photoreal cinematic painting, wide 16:9. The great white columned hall of the Tauride Palace in St Petersburg in May 1906, where the first State Duma met: tall white columns, a high ceiling, rows of curved benches filled with hundreds of deputies (men in dark suits, in peasant coats, in priests' robes), a raised speaker's platform at the far end, sunlight through tall windows.

Light: bright spring daylight from the LEFT. Muted whites, creams and dark suits. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

---

## Chapter 9: Eight days (scenes 70–79)

### 75 · scene 71 · the secret agreement, 1915: prop

```
Photoreal close-up, seen from above at about 30 degrees. Two sheets of thick cream diplomatic paper from 1915 lying one over the other, covered in neat typewritten lines that are too blurred to read, with three red wax seals pressed at the bottom and a few unreadable ink signatures, a fountain pen lying across the corner.

Background: one plain flat light-grey backdrop, no table, no shadow on it, everything inside the frame with space around it.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No readable text, no logos, no watermark.
```

### 76 · scene 72 · headquarters, 1915: plate

```
Photoreal cinematic painting, wide 16:9. The Russian army headquarters (Stavka) in 1915: a plain room in a provincial governor's house with tall windows, a long table covered with large military maps, pins and coloured pencils, a field telephone on a side table, maps pinned on the walls, a stove in the corner. No people (they are a separate layer). Grey autumn light outside.

Light: grey daylight from the LEFT, a green-shaded desk lamp on the table. Muted khakis and greys. Photoreal cinematic painting, sharp, high detail, no grain. No readable text, no logos, no watermark.
```

### 77 · scene 72 · Nicholas II takes command: hero layer

```
Attach R6. Use the attached reference for his face, beard, build and uniform exactly.

Photoreal cinematic painting. Nicholas II standing alone over an unseen map table, full figure, three-quarter view facing the right, both hands resting on the table edge, leaning slightly forward, looking down with a quiet, burdened face. Khaki field tunic with colonel's shoulder boards, brown belt, tall black boots.

Background: one plain flat light-grey backdrop, no floor, no shadow on it, the whole figure inside the frame with space on all sides.

Light: grey daylight from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 78 · scene 73 · General Brusilov: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of the Russian general Aleksei Brusilov in 1916, aged 62, cut off at mid-chest, turned three-quarters to the left. A lean, fit older man with a narrow face, grey hair cut short, a neat grey moustache, sharp clever eyes, a firm calm expression. A khaki First World War general's tunic with gold shoulder boards and a white cross at the collar.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 79 · scene 74 · the bread queue, Petrograd 1917: plate

```
Photoreal cinematic painting, wide 16:9. A snowy street in Petrograd in February 1917: tall grey apartment buildings, a bakery with a small shop window and a closed door at the left, a long queue of cold people stretching away along the pavement into the distance, snow falling, a frozen tram in the background, grey morning dark.

Light: dim cold morning light from the LEFT, a weak yellow light in the bakery window. Muted greys and browns. Photoreal cinematic painting, sharp, high detail, no grain. No readable text, no logos, no watermark.
```

### 80 · scene 74 · women in the queue: foreground layer

```
Photoreal cinematic painting. Five working women of Petrograd in February 1917 standing in a queue, full figures, side view facing the left: long dark worn coats, thick woollen shawls over their heads, felt boots, one holding an empty basket, one with a small child against her, hands tucked into sleeves, exhausted angry faces, snow on their shawls.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole group inside the frame with space on all sides.

Light: dim cold light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 81 · scene 75 · Rasputin: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of Grigori Rasputin in 1916, aged 47, cut off at mid-chest, turned three-quarters to the right. Long dark-brown hair parted in the middle and falling to his shoulders, a long untidy dark beard, a large nose, deep-set piercing pale eyes staring straight at the viewer, an unsettling, hypnotic expression. A plain light peasant shirt belted at the waist under a long black coat.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 82 · scene 77 · Nevsky Prospekt, February 1917: plate

```
Photoreal cinematic painting, wide 16:9. Nevsky Prospekt in Petrograd in late February 1917: a huge crowd of workers and soldiers filling the snowy avenue from side to side, plain red banners and red flags without any writing raised above heads, a stopped tram, the tall thin golden spire of the Admiralty far down the avenue, people on lamp posts and balconies.

Light: grey winter daylight from the LEFT, the red banners the only strong colour. Photoreal cinematic painting, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 83 · scene 77 · soldiers join the crowd: middle layer

```
Photoreal cinematic painting. A group of seven Russian soldiers of 1917 walking to the right, joining the crowd, full figures, three-quarter view: long grey greatcoats, grey fur caps, rifles held up high or slung on the shoulder, red ribbons pinned on their coats, cheering, two of them arm in arm with workers in caps.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole group inside the frame with space on all sides.

Light: grey winter daylight from the LEFT. Muted realistic colours with small red accents, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 84 · scene 78 · the imperial train carriage, Pskov: plate

```
Photoreal cinematic painting, wide 16:9. Inside the salon carriage of the Russian imperial train at night on 15 March 1917, stopped at Pskov: dark polished wood panelling, green leather armchairs, a small writing table with a green-shaded lamp, papers on the table, heavy curtains half drawn over the windows with the dark snowy station platform and a few lights outside. No people (they are separate layers).

Light: warm lamplight from the LEFT, cold blue night outside. Photoreal cinematic painting, sharp, high detail, no grain. No readable text, no logos, no watermark.
```

### 85 · scene 78 · the two delegates: middle layer

```
Photoreal cinematic painting. Two Russian politicians of 1917 standing side by side, seen from behind and slightly to the side, looking to the right: dark wool suits, starched white collars, one holding a bowler hat and a leather folder, the other with his hands clasped behind his back. Faces not visible.

Background: one plain flat light-grey backdrop, no floor, no shadow on it, both figures inside the frame with space on all sides.

Light: warm lamplight from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 86 · scene 78 · Nicholas II signs: hero layer

```
Attach R6. Use the attached reference for his face, beard, build and uniform exactly.

Photoreal cinematic painting. Nicholas II sitting at a small table signing a paper with a pen, full figure in the chair, three-quarter view facing the left, his head bowed, a calm, empty, resigned face. Khaki tunic, brown belt. The paper shows only blurred unreadable lines.

Background: one plain flat light-grey backdrop, nothing but the chair and table, no shadow on the backdrop, inside the frame with space on all sides.

Light: warm lamplight from the LEFT. Muted realistic colours, sharp, high detail, no grain. No readable text, no logos, no watermark.
```

### 87 · scene 78 · Grand Duke Michael Alexandrovich: portrait card

```
Photoreal cinematic painting. Head-and-shoulders portrait of Grand Duke Michael Alexandrovich of Russia in 1917, aged 38, cut off at mid-chest, turned three-quarters to the right. A tall slim man with a long gentle face, short light-brown hair, a neat moustache, no beard, kind uncertain eyes. A khaki First World War cavalry general's tunic with gold shoulder boards.

Background: one plain flat light-grey backdrop, nothing touching the frame edges except the bottom of the bust.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

---

## Props for the map board (pieces that move across the map)

All of these are seen from **high above at about 50 degrees**, like a drone looking down, so they sit on the tilted map.
Each one goes on plain light grey with space around it, with light from the LEFT.

### 88 · Russian sailing warship, 1770

```
Photoreal, seen from high above at about 50 degrees, a single Russian ship of the line of 1770 under full sail, sailing to the right: a dark wooden hull with a yellow stripe along the gun ports, three masts with white sails filled by wind, a white flag with a blue diagonal cross at the stern, a small white wake.

Background: one plain flat light-grey backdrop, no sea, no shadow on it, the whole ship inside the frame with space on all sides.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 89 · Peter's galley, 1714

```
Photoreal, seen from high above at about 50 degrees, a single long, low Russian war galley of 1714 rowing to the right: a narrow wooden hull, two banks of long oars dipping in the water, one mast with a furled lateen sail, a small cannon at the bow, soldiers packed on deck, a white flag with a blue diagonal cross at the stern.

Background: one plain flat light-grey backdrop, no sea, no shadow on it, the whole galley inside the frame with space on all sides.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 90 · Ottoman sailing warship, 1770

```
Photoreal, seen from high above at about 50 degrees, a single Ottoman ship of the line of 1770 at anchor facing the left: a dark wooden hull with a red stripe along the gun ports, three masts with sails furled, a plain red flag at the stern, no writing anywhere.

Background: one plain flat light-grey backdrop, no sea, no shadow on it, the whole ship inside the frame with space on all sides.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 91 · Russian battleship, 1905

```
Photoreal, seen from high above at about 50 degrees, a single Russian pre-dreadnought battleship of the Second Pacific Squadron, 1905, steaming to the right: a long black hull, a white superstructure, two tall yellow funnels with black tops pouring dark smoke, two gun turrets fore and aft, a white flag with a blue diagonal cross at the stern, a white bow wave.

Background: one plain flat light-grey backdrop, no sea, no shadow on it, the whole ship and smoke inside the frame with space on all sides.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 92 · Japanese battleship, 1905

```
Photoreal, seen from high above at about 50 degrees, a single Japanese pre-dreadnought battleship of 1905 steaming to the left: a long dark grey hull and grey superstructure, two grey funnels with light smoke, gun turrets fore and aft, a small plain flag, a white bow wave.

Background: one plain flat light-grey backdrop, no sea, no shadow on it, the whole ship inside the frame with space on all sides.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 93 · Trans-Siberian train, 1900

```
Photoreal, seen from high above at about 50 degrees, a Russian steam locomotive of 1900 pulling three green passenger carriages and one brown goods wagon, running to the right along a short piece of track, a black engine with a red-painted wheel frame, a tall chimney with white steam and smoke trailing back over the carriages, a little snow on the roofs.

Background: one plain flat light-grey backdrop, no ground except the short piece of track, no shadow on the backdrop, the whole train inside the frame with space on all sides.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 94 · Swedish supply wagon, 1708

```
Photoreal, seen from high above at about 50 degrees, a single heavy four-wheeled wooden supply wagon of 1708 covered with grey canvas, pulled to the right by four brown horses, a Swedish driver in a dark blue coat and tricorne on the seat, barrels and sacks tied on the back.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, the whole wagon and horses inside the frame with space on all sides.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 95 · bronze field cannon, 1701

```
Photoreal, seen from high above at about 50 degrees, a single bronze field cannon of 1701 on a green-painted wooden carriage with two large spoked wheels, the barrel freshly cast with a warm golden-bronze shine, pointing to the right, a small pile of black iron cannonballs beside it.

Background: one plain flat light-grey backdrop, no ground, no shadow on it, everything inside the frame with space on all sides.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 96 · the Imperial Crown of Russia

```
Photoreal close-up, seen from the front and slightly above, the Great Imperial Crown of Russia: two half-spheres of silver set with thousands of white diamonds and rows of large white pearls, separated by a central arch of diamonds and leaves, topped by a very large dark red spinel stone and a small diamond cross. Sharp sparkle on the stones.

Background: one plain flat light-grey backdrop, no cushion, no shadow on it, the whole crown inside the frame with space on all sides.

Light from the LEFT. Realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 97 · the Cap of Monomakh

```
Photoreal close-up, seen from the front and slightly above, the Cap of Monomakh, the old crown of the Russian tsars: a rounded gold filigree cap made of eight gold plates with fine lace-like patterns, set with large rubies, emeralds and pearls, a band of dark brown sable fur around the bottom, and a small gold cross on a gold knob at the top.

Background: one plain flat light-grey backdrop, no cushion, no shadow on it, the whole cap inside the frame with space on all sides.

Light from the LEFT. Realistic colours, sharp, high detail, no grain. No text, no logos, no watermark.
```

### 98 · a pile of paper roubles, 1917

```
Photoreal close-up, seen from above at about 50 degrees, a messy heap of old Russian paper banknotes from 1917, in faded pale green, brown and lilac colours with ornate engraved patterns, some bundled with string, some loose and curling. All the numbers and words on the notes are blurred and unreadable.

Background: one plain flat light-grey backdrop, no table, no shadow on it, the whole pile inside the frame with space on all sides.

Light from the LEFT. Muted realistic colours, sharp, high detail, no grain. No readable text or numbers, no logos, no watermark.
```

---

## Checklist

| # | What | For scene |
|---|---|---|
| R1–R6 | references: Peter, Charles XII, Catherine, Alexander I, Kutuzov, Nicholas II | — |
| 01–03 | throne room plate + foreground, Nicholas II card | 4, 6, 79, 86 |
| 04–13 | Feodor, Kremlin 1598 + bell, False Dmitry, Poles in the Kremlin + hussar, Minin & Pozharsky, coronation (3) | 7–11 |
| 14–16 | law scroll, serf village + peasants | 14 |
| 17–37 | Peter: Voronezh (3), Amsterdam (3), Narva (3), St Petersburg (2), Mazepa, Poltava (3), Prut (2), Emperor (2), city on bones (2) | 19–30 |
| 38–45 | Catherine: coup (3), Peter III, Rumyantsev, Sevastopol (2), Catherine at 60 | 32–38 |
| 46–56 | Paul, castle (2), Alexander I, Fili (3), Napoleon at the window (2), Paris (2) | 39–47 |
| 57–63 | Nicholas I, Sevastopol siege (3), Alexander II, 1861 village (2) | 49–53 |
| 64–68 | Shamil, Samarkand (2), Vladivostok, Alaska payment | 55–60 |
| 69–74 | census, Port Arthur, Bloody Sunday (3), the Duma | 62–69 |
| 75–87 | secret treaty, Stavka (2), Brusilov, bread queue (2), Rasputin, Nevsky (2), the abdication (3), Michael | 71–78 |
| 88–98 | board props: 2 Russian ships, galley, Ottoman ship, Japanese battleship, train, wagon, cannon, 2 crowns, roubles | across the film |
