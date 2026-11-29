# The Silent Killer in the Room: GPT prompt pack (reference #13 style)

**Video:** 130.8 s (your VO at 1.10x), 9:16. Every time below is from your real VO.

**Render:** 1080p for checks; 4K only if you ask.

## The look we are matching (from the reference)

1. **Diorama sets.** Every scene looks like a lit miniature model:
   - walls are **painted wooden planks**: mustard yellow, deep indigo-blue, purple or crimson;
   - lighting is strong and coloured (warm coal-orange against cold indigo night);
   - props are photoreal and placed neatly, like a set.
2. **No googly eyes** in this style. People are real and serious; the family is always asleep.
3. **3D "inside the body" animation** in the Zack D. Films style: glossy, wet, glowing medical-render look. **We already have these 29 pieces from the trial** (lungs, blood cells, haemoglobin, molecules, shockwave), so they are not in this list.
4. **Text:**
   - a **two-line headline** top-left on every shot: small white line, then a big orange or cyan line in a tall narrow bold font;
   - **flip counters** for dates and numbers;
   - **paper cards** pinned to the wall.

   I make all of these in code, so there's nothing to generate for them.
5. **A wood-board texture over every frame**: already have it (BG06 from the trial).

### How I animate it (Remotion)

**Diorama shots**
- Layers (wall, props, people, foreground) move at different depths for parallax.
- Lighting changes over time: night → morning, the coal glow fading to ash.
- CO molecules (code) drift out of the coal and fill the room.
- The door swings open with light spilling in.
- Hands pour water on the coal.
- A phone types a message.

**3D shots:** the fly-through from the trial, plus new pieces for the burning coal, the brain and heart, and the artery with an oxygen gauge.

**Transitions:** zoom-blur and whip-blur on story turns; slow push-ins everywhere else.

---

## Rules
1. Name files exactly by code. Send GPT's **largest native size, no upscaling**.
2. **Cut-outs** go on a **transparent background**. A plain light-grey background is fine if GPT refuses.
3. **Copy the STYLE text exactly** in every prompt.
4. For **edit** items, edit the named image and change ONLY what is written. That keeps the same room, the same people and the same camera.
5. Keep subjects **big** in the frame.
6. Nothing graphic: the family looks peacefully asleep, always.

---

## STYLE LOCKS

### STYLE D: diorama (all room, door, street and outdoor shots)
```
A stylised miniature-diorama look, like a high-end cinematic 3D render of a small handmade set: photoreal
materials (block-print cotton quilts, clay, worn painted wood, brass), soft volumetric light, strong saturated
colour lighting, shallow depth of field, subtle film grain. North Indian home, winter, 2024. NOT cartoon,
NOT plastic, NOT over-sharpened. NO text, NO letters, NO logos, NO watermarks.
```

### STYLE B: inside the body (same as the trial)
```
High-end 3D medical animation render in the style of a viral science short: glossy, wet, translucent organic
surfaces with subsurface scattering, deep crimson and magenta tones, soft rim light, volumetric glow, floating
depth particles, shallow depth of field with creamy bokeh, cinematic. Hyper-detailed, clean, beautiful, not gory.
NOT a diagram, NOT cartoon. NO text, NO letters, NO labels, NO watermarks.
```

### CUT-OUT HEADER
```
Isolated cut-out on a fully transparent background (PNG with alpha). No scenery, no floor, no background colour.
The whole subject inside the frame with a small margin, nothing cropped, clean soft edges.
```

### WALL COLOURS (for the WL backgrounds)
- **Indigo:** `deep indigo-blue painted wooden planks`
- **Mustard:** `warm mustard-yellow painted wooden planks`
- **Purple:** `deep purple painted wooden planks`
- **Crimson:** `deep crimson painted wooden planks`

---

## Part 1: The family (make the sheet first; attach it to every family prompt)

**CS1 THE FAMILY**
```
Character sheet on plain light grey, the same North Indian family of four standing side by side, front view, and
again lying asleep side by side seen from above: THE FATHER aged 38, thin moustache, short black hair, white vest;
THE MOTHER aged 34, hair in a long braid, small bindi, maroon cardigan over a cotton suit; THE OLDER SON aged 9 and
THE YOUNGER SON aged 6, both with short black hair, wool sweaters. Peaceful faces. Photoreal, STYLE D.
```

## Part 2: Diorama sets (STYLE D; no cut-out header) — portrait 1024x1536
| Code | Prompt |
|---|---|
| SET01 | `An empty diorama bedroom at night, seen straight on like a stage: indigo-blue painted plank walls, exposed wooden ceiling beams, a small window high in the middle with a moon outside, a bare bulb hanging switched off, a wooden peg rack with shawls on the left, a bare concrete floor. Warm orange glow from the bottom of the frame (a coal pot out of shot). No bed, no people.` |
| SET01b | edit SET01 → `next morning: pale cold daylight through the window, the orange glow gone, everything bluish-grey and still.` |
| SET02 | `Empty narrow lane in an old Delhi neighbourhood at dusk, diorama look: tall narrow brick and plaster houses on both sides, a street lamp, purple-orange sky, cold haze, no people.` |
| SET03 | `Close view of an indigo-blue painted plank wall with a small wooden window, frost on the glass, night, a lamp glow outside, nobody.` |
| SET04 | `An old green-painted wooden door with an iron latch, set in an indigo-blue plaster wall, front view, closed, night.` |
| SET05 | `A wide night view over a dense Delhi neighbourhood of flat-roofed houses, hundreds of small lit windows, a full moon, purple-indigo sky, diorama look. No people.` |
| SET06 | `The outside of the same green door in the morning: pale grey-blue cold light, a narrow cement step, the door closed and silent. No people.` |
| SET07 | `A sunny winter morning outside a small white-washed North Indian house with a teal door, blue sky, warm golden sunlight, a cement courtyard. No people.` |
| WL01 | `Flat front view of Indigo painted wooden planks, full frame, evenly lit with a soft vignette, nothing on it.` |
| WL02 | `Flat front view of Mustard painted wooden planks, full frame, evenly lit with a soft vignette, nothing on it.` |
| WL03 | `Flat front view of Purple painted wooden planks, full frame, evenly lit with a soft vignette, nothing on it.` |
| WL04 | `Flat front view of Crimson painted wooden planks, full frame, evenly lit with a soft vignette, nothing on it.` |

## Part 3: The family cut-outs (CUT-OUT HEADER + STYLE D + attach CS1)
| Code | Prompt |
|---|---|
| FM01 | `A wooden double bed (front view, like on a stage) with the whole family of four asleep side by side under four bright block-print quilts (magenta, saffron-yellow, teal, red), heads on white pillows, a row of four pairs of slippers on the floor in front, warm orange light from below, indigo night shadows.` |
| FM02 | edit FM01 → `same, but in pale cold morning light, no warm glow.` |
| FM03 | edit FM01 → `the colours slightly drained and grey, cold blue light, completely still.` |
| FM04 | `THE FATHER asleep on his back, seen from directly above, head on a white pillow, a magenta block-print quilt to his chest, a phone lying next to his head, warm side light.` |
| FM05 | `THE MOTHER asleep on her back from above, white pillow, saffron-yellow quilt, braid on the pillow, warm side light.` |
| FM06 | `THE TWO SONS asleep side by side from above, teal and red quilts, white pillows, warm side light.` |
| FM07 | `THE FATHER asleep in side profile facing RIGHT, head on a white pillow, magenta quilt, calm slow breathing, warm orange light from the front, indigo shadows behind.` |
| FM08 | edit FM07 → `his eyes barely half open, heavy and confused, too weak to move.` |
| FM09 | `THE FATHER and THE MOTHER pulling up their quilts in bed, sitting half up, about to lie down, cosy, warm light.` |
| FM10 | `The whole family of four standing outside wrapped in shawls and blankets, seen from behind, looking at the morning sun, relieved.` |
| FM11 | `A man's hand reaching to turn an iron door latch from the inside, close-up, warm light.` |

## Part 4: The angithi (CUT-OUT HEADER + STYLE D; make each by EDITING AG01)
| Code | Prompt |
|---|---|
| AG01 | `A traditional round clay angithi (coal brazier) full of burning coals with small flames and thin smoke rising, three-quarter view from slightly above, warm glow, night light.` |
| AG02 | edit AG01 → `no flames and no smoke, the coals only glowing deep red-orange.` |
| AG03 | edit AG01 → `the coals burnt out to grey ash, cold, no glow.` |
| AG04 | edit AG01 → `two hands pouring water from a steel jug onto the coals, steam bursting up.` |
| AG05 | edit AG01 → `two hands carrying the angithi by its rim, lifting it (as if taking it outside).` |

## Part 5: Props (CUT-OUT HEADER + STYLE D)
| Code | Prompt |
|---|---|
| PR01 | `A row of four pairs of slippers neatly lined up (big brown chappals, red, blue, green small ones), front view.` |
| PR02 | `An old glass thermometer on a wooden plate, the red line very low, front view.` |
| PR03 | `A heavy iron door latch and bolt on green-painted wood, close-up, closed.` |
| PR04 | `A police officer's hand in a khaki sleeve pushing hard on a green wooden door, close-up.` |
| PR05 | `A green wooden door swinging open (only the door leaf, three-quarter view, as if opening inward).` |
| PR06 | `A bare light bulb on a twisted wire, switched off.` |
| PR07 | edit PR06 → `the bulb switched on, warm glow.` |
| PR08 | `A smartphone held in two hands, seen from the front, screen dark (I add the screen in code), warm skin, night light.` |
| PR09 | `A blank old paper card with a small piece of tape at the top, slightly curled, flat front view (I add text in code).` |
| PR10 | `A blank torn newspaper clipping, aged paper, no readable text, flat front view.` |
| PR11 | `A red pushpin.` |
| PR12 | `A sticky note, cream, blank, slightly curled.` |

## Part 6: New 3D pieces (STYLE B unless written)
| Code | Prompt |
|---|---|
| CO01 | `STYLE B variant with warm colours: a wide bed of burning coal pieces seen at ground level, glowing red-orange cracks, small yellow flames dancing, sparks, dark purple background above. Full frame portrait (no cut-out).` |
| CO02 | edit CO01 → `no flames at all, the coals only glowing deep red, faint heat shimmer, no smoke.` |
| CO03 | `STYLE B. Cut-out: a ball-and-stick carbon monoxide molecule made of one glossy BLACK sphere and one glossy RED sphere, glowing faintly, larger and more detailed (hero shot).` |
| BR01 | `STYLE B. Cut-out: a realistic glossy human brain, side view, pink with subtle glow.` |
| HT01 | `STYLE B. Cut-out: a realistic glossy human heart, three-quarter view, deep red, subtle glow.` |
| BR02 | edit BR01 → `the brain duller, greyer, dim glow fading.` |
| HT02 | edit HT01 → `the heart duller and darker, dim.` |
| AR01 | `STYLE B. Full frame portrait (no cut-out): a cut-open artery seen in cross-section like a Y-shaped channel, glossy pink walls, red blood cells flowing inside, deep purple background.` |
| GA01 | `Cut-out: a round brass pressure gauge with a white dial and an empty centre (no needle), dial marked with a red zone on the left and a green zone on the right, a small O2 symbol, front view, glossy.` |
| GA02 | `Cut-out: a single thin black gauge needle with a brass centre cap, pointing straight up.` |
| NS01 | `STYLE D. Cut-out: an extreme close-up of THE FATHER's nose in side profile facing RIGHT, the nostril clearly visible, warm light (match the trial's nose shot).` |
| EY01 | `STYLE D. Cut-out: extreme close-up of THE FATHER's eye barely opening, heavy-lidded, side light.` |

## Part 7: FX (CUT-OUT HEADER)
| Code | Prompt |
|---|---|
| FX10 | `Thin grey-white smoke rising in a column, soft, semi-transparent.` |
| FX11 | `A burst of white steam, soft, semi-transparent.` |
| FX12 | `Warm volumetric light rays pouring through a doorway, soft, semi-transparent.` |
| FX13 | `Faint cold breath vapour, soft white, semi-transparent.` |

---

## Already have (from the trial — DO NOT regenerate)
BG02 windpipe · BG03 lung air sacs · BG04 blood vessel · BG05 deep-red backdrop · BG06 board texture · LG01–LG03 · RB01–RB05 · HB01, HB01b, HB02–HB05 · MO01–MO03 · FX01–FX03 · MN01–MN03.

**New to generate: 61 images** (CS1, SET01–SET07 + SET01b, WL01–WL04, FM01–FM11, AG01–AG05, PR01–PR12, CO01–CO03, BR01–BR02, HT01–HT02, AR01, GA01–GA02, NS01, EY01, FX10–FX13).

---

## Shot plan (my edit, on your real times)
| # | Time | VO | Shot |
|---|---|---|---|
| 1 | 0.00 | You think the warmest room | SET01 + FM01 + AG01, warm glow pulsing; slow push. "THE WARMEST ROOM" |
| 2 | 3.10 | but in 2024, one coal pot killed | push on AG01; molecules start rising. "KILLED A FAMILY / OF FOUR" |
| 3 | 7.88 | Delhi, | SET02 lane, a slow drift down the lane. "DELHI" |
| 4 | 8.96 | January 2024, | WL02 mustard wall: **flip counter** "14 JANUARY 2024" + PR10 clipping pinned with PR11 |
| 5 | 10.70 | the middle of a bitter cold wave | SET03 + PR02 thermometer, line dropping (code), FX13 breath. "BITTER / COLD WAVE" |
| 6 | 12.96 | A husband, his wife, and their two young sons | FM04 → FM05 → FM06 quick top-down swaps |
| 7 | 14.20 | lock their door from the inside | SET04 + FM11 hand turns the latch PR03, clunk. "LOCKED / FROM THE INSIDE" |
| 8 | 17.20 | pull up their quilts | FM09 |
| 9 | 18.32 | and go to sleep | SET01 + FM01, PR07 → PR06 bulb off, room drops to the glow |
| 10 | 19.54 | Next to the bed, a small clay pot of burning coal | push down to AG01 at the foot of the bed |
| 11 | 22.84 | An angithi | WL03 purple wall + AG01 hero, smoke FX10. "AN ANGITHI" |
| 12 | 23.82 | millions of Indian homes | SET05 city of lit windows (warm glows). "MILLIONS / OF HOMES" |
| 13 | 27.44 | The next morning | SET01b + FM02 + AG03 ash; light shifts night → morning. "NEXT MORNING" |
| 14 | 28.56 | nobody opens the door | SET06 door from outside, still |
| 15 | 30.00 | From outside, everything looks normal | SET06 slow push, birds (code) |
| 16 | 32.60 | The police break in | PR04 hand shoves, door shakes, whip-blur. "POLICE / BROKE IN" |
| 17 | 33.92 | All four are unconscious | SET01b + FM03, pale. "ALL FOUR / UNCONSCIOUS" |
| 18 | 35.96 | None of them survive | WL01 + PR01 slippers row, slow push. "NONE OF THEM / SURVIVED" |
| 19 | 37.50 | No fire, no smoke, no sound | black: three words pop in one by one (code) |
| 20 | 40.44 | So what killed them? | AG01 on WL03, molecules sneaking out. "WHAT / KILLED THEM?" |
| 21 | 42.32 | When coal burns | CO01 3D coal bed with flames |
| 22 | 43.42 | carbon monoxide | CO03 hero molecule spins up out of the coals. "CARBON / MONOXIDE" |
| 23 | 45.90 | You can't see it, you can't smell it | CO01, molecules invisible→visible flicker (code). "YOU CAN'T SEE IT" |
| 24 | 48.10 | the silent killer | WL04 crimson + CO03 slow spin. "THE SILENT / KILLER" |
| 25 | 50.64 | And here's the trap | whip-blur to SET01 at night |
| 26 | 51.98 | once the flames die down… smoke is gone | AG01 → AG02 (flames vanish, smoke fades). "SMOKE GONE" |
| 27 | 54.48 | the coal keeps glowing red | CO02 3D glowing coals. "STILL / GLOWING" |
| 28 | 56.40 | it keeps making the gas | CO02 with a stream of molecules pouring up (code) |
| 29 | 57.86 | In a closed room | SET01 + FM01 + AG02, molecules drifting across the room |
| 30 | 59.54 | nowhere for it to go | molecules fill the room densely (code). "IT FILLS / THE ROOM" |
| 31 | 61.24 | So with every breath, it goes in | FM07 side profile, molecules drifting into his nose. "WITH EACH BREATH" |
| 32 | 63.78 | Through the nose | NS01 / MN02 zoom into the nostril → MN03 (trial) |
| 33 | 64.78 | down into the lungs | BG02 windpipe + LG01 fly → BG03 + LG02 |
| 34 | 66.14 | straight into the blood | LG03 membrane → BG04 blood tunnel with cells. "INTO THE BLOOD" |
| 35 | 68.06 | Your blood carries oxygen… hemoglobin | RB05 → HB01 → HB01b with O2 docking. "HAEMOGLOBIN / CARRIES OXYGEN" |
| 36 | 71.52 | carbon monoxide grabs hemoglobin | HB03 pocket with O2, CO incoming |
| 37 | 73.50 | more than 200 times more strongly | HB04 slam + FX02 shockwave + O2 knocked out. "200× / STRONGER" |
| 38 | 77.14 | So one by one, it takes oxygen's seat | HB05, pockets switch one by one. "TAKES OXYGEN'S / SEAT" |
| 39 | 80.14 | and it doesn't let go | HB05 tight push, red glow pulse |
| 40 | 81.70 | Your brain and your heart start running out | WL02 + BR01/HT01 on a red line → BR02/HT02 dim. "BRAIN, HEART / LESS OXYGEN" |
| 41 | 84.54 | And the scariest part? | whip-blur to black, beat |
| 42 | 86.02 | Your body doesn't panic | AR01 artery + GA01/GA02 gauge needle sitting on green. "YOUR BODY / DOESN'T PANIC" |
| 43 | 87.20 | You don't gasp. You don't feel like you're choking | FM07 calm breathing, molecules around him. "NO GASPING" |
| 44 | 90.46 | You just feel heavy, sleepy, a slight headache | FM07 push, colour slowly drains, three words pop (code) |
| 45 | 94.40 | And the sleep gets deeper | SET01 + FM03 darkening, slow pull back |
| 46 | 96.20 | Even if you do wake up | EY01 eye barely opening |
| 47 | 97.66 | too weak to reach the door | FM08 + SET04 door stretching far away (code dolly-zoom). "TOO WEAK / TO REACH THE DOOR" |
| 48 | 100.66 | this isn't one family's story | pull back through the window to SET05 city at night. "NOT JUST / ONE HOME" |
| 49 | 102.94 | Every winter, the news reports | WL02: PR10 clippings slide in, pinned (code), stack grows |
| 50 | 106.92 | A heater, or a coal pot, a closed room | three PR09 cards pop in (code icons) |
| 51 | 109.74 | A family that never wakes up | SET01b + FM03, still, slow fade |
| 52 | 111.94 | So here's what to remember | cut to WL02 warm yellow, a checklist card (PR09) |
| 53 | 113.50 | Never sleep with anything burning in a closed room | SET01 + FM01 + AG01, a red ✕ (code). "NOTHING BURNING / IN A CLOSED ROOM" |
| 54 | 116.18 | Put it out | AG04 water + FX11 steam. "PUT IT OUT" |
| 55 | 117.60 | and take it outside before bed | AG05 carried out, SET06 doorway. "TAKE IT / OUTSIDE" |
| 56 | 119.06 | If anyone gets a headache, feels dizzy, or starts vomiting | WL01 + three PR12 notes pop in. "HEADACHE · DIZZY / VOMITING?" |
| 57 | 122.34 | don't wait | whip-blur |
| 58 | 123.24 | Open the doors and get everyone into fresh air | PR05 doors fly open + FX12 light floods SET01 → SET07 + FM10. "OPEN THE DOORS / AT ONCE" |
| 59 | 126.00 | And send this to your family | SET05 city + PR08 phone, typing in code. "SEND THIS / TO YOUR FAMILY" |
| 60 | 127.62 | One message could keep someone you love waking up tomorrow | SET07 morning, warm, slow push, fade |

---

## What to send
One Drive folder or zip with the **61 new images** at native size, named by code. The trial pieces are already on my side.
