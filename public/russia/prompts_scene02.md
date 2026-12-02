# Scene 2 (0:10.6–0:20.0): asset prompts

"उसी Russia में, Napoleon, जिससे पूरा Europe काँपता था, Moscow तक पहुँचा। और जिस रात वो Moscow में घुसा, उसी रात से
Moscow जलने लगा।"

**Napoleon comes only from GPT images** (Veo won't make real people). The 2.5D shot is built in code from separate
layers, like the "Empire Builder" sample. Veo is used only for generic soldiers and burning Moscow.

## How to generate (read once)

- **Make image 1 first** (the character reference). For every later Napoleon image, attach image 1 and add "Use the
  attached reference for his face, build, hair and uniform exactly." That keeps him the same man in every shot, here
  and in the 1812 chapter later.
- **One style for every layer:** photoreal cinematic painting, late-summer 1812, low warm sun from the LEFT, soft haze
  and smoke in the air, muted earthy colours, no grain. Keep the light from the left in every image or the layers won't
  match.
- **Plain background** on every cut-out (images 2–5): one flat light grey, no shadows on the backdrop, nothing touching
  the frame edges. I cut them out.
- **Largest size GPT gives,** landscape unless noted. No text, logos, signatures or watermarks in any image.

---

## GPT image 1: Napoleon character reference (not shown on screen)

```
Character reference sheet of Napoleon Bonaparte in 1812, aged 43, photoreal cinematic painting style, three views side by side on one plain flat light-grey background: front view head and shoulders, three-quarter view head and shoulders, and full-body standing three-quarter view.

His appearance: short and stocky with a slightly rounded face and a little weight around the chin, clean-shaven, pale skin, short dark-brown hair thinning at the front with a few strands falling on the forehead, grey-blue eyes, a calm, hard, commanding expression.

His clothes, exactly the same in all three views: a long plain grey greatcoat (riding coat) worn open, over a dark green colonel's uniform coat of the Chasseurs of the Guard with red collar and cuffs and small gold buttons, a white waistcoat, white breeches, tall black riding boots, and the famous black bicorne hat worn sideways (the points to the left and right), with a small tricolour cockade.

Lighting: soft warm light from the left, gentle shadows on the right side of the face. Muted, realistic colours.

No text, no labels, no logos, no watermark.
```

## GPT image 2: Napoleon on his white horse (the hero layer)

```
Use the attached reference for his face, build, hair and uniform exactly.

Photoreal cinematic painting. Napoleon Bonaparte in 1812 sitting calmly on a grey-white Arabian horse, full figure of horse and rider, three-quarter side view, the horse turned to the right of the frame and standing still with one front hoof slightly raised. He holds the reins in his left hand, looks ahead into the distance to the right with a hard, confident face. The grey greatcoat hangs open over the dark green uniform, the black bicorne sideways, tall black boots in the stirrups. The horse has a dark red saddle cloth with a simple gold border (no letters or symbols), a black leather bridle.

Background: one plain flat light-grey backdrop, no ground, no shadow on the backdrop, the whole horse and rider fully inside the frame with space on all sides.

Light: low warm late-afternoon sun from the LEFT, soft haze, warm highlights on the left edges of the coat and the horse, gentle shadows on the right. Muted realistic colours, sharp focus, high detail.

No text, no logos, no watermark.
```

## GPT image 3: officers and flag-bearers (the middle layer)

```
Photoreal cinematic painting. A group of six to eight French officers and soldiers of 1812 standing and sitting on horses in a loose group, seen from the side and slightly behind, all looking toward the right of the frame. Uniforms of 1812: dark blue coats with white lapels and red cuffs, white trousers, black shakos and bicorne hats, gold epaulettes on the officers. Two soldiers hold tall French regimental flags in the colours blue, white and red, topped with a gilded eagle on the pole; the flags hang in loose folds with no writing on them. One drummer with a drum on his hip.

Nobody in the group is Napoleon; ordinary faces, partly turned away.

Background: one plain flat light-grey backdrop, no ground, no shadows on the backdrop, the whole group inside the frame with space around it.

Light: low warm late-afternoon sun from the LEFT, soft haze, muted realistic colours, sharp focus.

No text, no logos, no watermark.
```

## GPT image 4: the Grande Armée on the plain (the deepest layer, full frame)

```
Photoreal cinematic painting, wide landscape, 16:9. The open Russian plain in late summer 1812 seen from a low hill: long columns of French infantry and cavalry marching away toward the right of the frame, stretching to the horizon, thousands of tiny figures with bayonets glinting, tricolour flags here and there, dust rising from the columns, a few columns of grey smoke from distant burning villages.

Sky: a large warm hazy sky, low sun on the LEFT just out of frame, golden light breaking through smoke and dust, soft clouds. The upper half of the image is mostly sky.

Bottom edge: the plain only, no foreground objects (the foreground is a separate layer).

Muted earthy colours, atmospheric depth, the far columns fading into haze. No text, no logos, no watermark.
```

## GPT image 5: the ridge (the foreground layer)

```
Photoreal cinematic painting, wide. The grassy crest of a low ridge in late summer, seen at eye level: dry yellow grass, a few grey rocks, a broken wooden cart wheel lying in the grass, trampled earth, a few wild thistles. It fills only the bottom of the image as a long strip running from the left edge to the right edge, with a ragged top edge of grass.

Above the ridge and around it: one plain flat light-grey backdrop (it will be cut out).

Light: low warm late-afternoon sun from the LEFT, the grass tops lit gold. Muted realistic colours, high detail.

No text, no logos, no watermark.
```

---

## Veo 1: French infantry column, green screen (8 s, for the board)

Generate this one first as the test, same as the Cossack clips.

```
Live-action shot for chroma keying, 16:9, highest resolution available, 8 seconds.

Background: a perfectly flat, evenly lit, pure chroma-key green backdrop (#00B140) filling the entire frame. No floor, no ground, no horizon, no set, no props, no shadows on the backdrop, no gradients, no vignette.

Subject: a column of about 30 to 40 French line infantry soldiers of 1812 marching in step in a column of fours, moving diagonally from the upper-left of the frame toward the lower-right, the whole column inside the frame with green space around it. Uniform: dark blue coat with white lapels and red cuffs, white waistcoat, white trousers, white cross-belts, black shako with a brass plate and a small red pompom, a brown knapsack with a rolled grey greatcoat on top, a musket with a fixed bayonet held on the left shoulder. One flag-bearer near the front carries a blue, white and red regimental flag on a pole topped with a gilded eagle; the flag hangs in loose folds with no writing. A drummer marches beside the column. Dusty boots, tired faces, ordinary soldiers.

Camera: completely locked-off and static, no camera movement, no zoom, no shake. High angle looking down at about 30 degrees, the same angle as a drone hovering in place, sharp focus on the whole column, deep depth of field.

Light: soft, even, shadowless studio light, no green reflections on the soldiers, no colour spill, crisp clean edges on bayonets, flags and plumes. The marching is steady and repeating so the clip can be looped.

Do not include: any green clothing or green objects; dust or smoke in the air; any ground or floor; text, logos or watermarks; any famous or recognisable person; music. No audio needed.
```

## Veo 2: Moscow burning at night (8 s, live hero shot)

```
Cinematic live-action shot, 16:9, highest resolution available, 8 seconds, realistic historical film look.

Night, September 1812. The city of Moscow is burning. Seen from a low hill across the river: the old city with hundreds of wooden houses and timber roofs on fire, the red-brick walls and pointed towers of the Kremlin and several onion-domed churches standing black against a wall of orange flames, huge columns of smoke lit orange from below rolling up into a dark night sky, sparks and glowing embers drifting across the frame. The dark river in the middle ground reflects the fire in long shimmering streaks.

Foreground: on the hill, three or four French soldiers of 1812 in shakos and greatcoats stand with their backs to the camera, small dark silhouettes against the fire, watching. Ordinary soldiers, no faces visible.

Camera: a slow, steady push forward toward the city, starting already in motion on the first frame, slight drift to the right, no shake. Wide lens.

Light and colour: the only light is the fire: deep orange and red against black and smoky blue-grey; strong contrast, glowing smoke, no grain.

Historical accuracy: towers with simple pointed tent roofs, no stars on the towers, no electric lights, no modern buildings, no cars, no modern objects.

Do not include: any text, titles, subtitles, logos or watermarks; any famous or recognisable person; music. Natural sound only (fire roar, crackling, distant bells) or no audio.
```

## Veo 3 (optional): the map turns into burning Moscow (frames to video)

Do this one only after Veo 2 is done, and only if you want the morph. I'll send you the start frame (our burning map
over Moscow). Give Veo **my frame as the first frame** and **the first frame of your Veo 2 clip as the last frame**, so
the morph lands exactly where the live shot starts.

```
Transition shot, 16:9, highest resolution available, 8 seconds. Start exactly on the first frame (a black-and-white satellite map seen from a tilted angle, with glowing orange fire spreading over one city) and end exactly on the last frame (the real city of Moscow burning at night, seen from a hill across the river).

The camera pushes forward and down into the map in one smooth continuous move. As it moves, the flat map surface rises into real terrain and buildings: the glowing fire marks on the map become real flames, the map's grey relief becomes the dark hill and the river, the smoke drawn on the map becomes real rolling smoke. The change happens gradually across the middle of the shot, with no cut and no flash.

Light: night, the only light is the fire, deep orange against black and smoky blue-grey.

Do not include: any text, titles, logos or watermarks; any famous or recognisable person; music. No audio needed.
```

---

## What I build in code (nothing needed from you)

The 2.5D Napoleon shot (layers, parallax truck, depth of field, drifting smoke and dust, his name fading in in the
world), the 1801 → 1812 year tag roll, Napoleon's 1812 Europe spreading in violet with the board trembling, the arrow
to Moscow, night falling on the board, fire spreading over Moscow on the map, the sound.
