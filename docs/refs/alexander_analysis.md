# Reference analysis: Alexander the Great (Russian long-form, 7 Dec 2026)

Source: the creator's Drive link for our next video. Same channel and house look as `russian_empire_analysis.md`.
Study only: nothing from it (frames, footage, music, script) goes into our video.
File: 3840×2160, **30 fps**, VP9, 20:43.6 (37,305 frames). Language: Russian. Title: "How Alexander the Great
conquered half the world".

Method, all at the native 30 fps:
- a per-frame change score and a 48×27 grey copy of every frame;
- a scene classifier on every frame (political map / satellite / full-screen footage), 99.9% right on held-out
  hand-labelled frames;
- camera tracking with feature matching every 0.5 s;
- contact sheets of the whole video at 2 fps (2,487 frames, all read);
- frame-by-frame strips of 18 moves;
- a word-timed transcript (faster-whisper small);
- voice/music stem split (htdemucs) with annotated spectrograms.

The cut detector built for Nitish finds almost nothing here (116 events, 6.7 a minute): this video has one hard
cut in 20 minutes. Everything is camera moves, fades and builds, so it was measured with the tools above instead.

## 1. Story and script

**Numbers**
- 2,422 words in 20:39: **117 words a minute**, flat from start to end (113–124 in every 2-minute block).
- Speech fills 93% of the running time. Only 15 pauses run longer than 0.8 s; the longest is 1.7 s.
- 319 sentences: median 7 words, 90% at 12 words or fewer. Present tense throughout.
- The word "он" (he) never appears. "Александр" is said 111 times, so every sentence names its subject.
- Sources are said out loud: "according to ancient authors" (4), "historians think/argue" (7), "as Plutarch/Arrian
  tells it" (3), and once "what really happened, nobody knows".

**Shape**

- **Hook, 0:00–0:46.** It opens cold at the end: "June 323 BC. Babylon. In the royal palace a young king lies in a
  fever. The king is only 32. This is Alexander of Macedon."
  - Then the empire's size, and a flashback: "11 years ago he was only just crossing into Asia, with fewer than
    50,000 men."
  - Then two questions: how did he smash the biggest empire in the world, and why did it fall apart right after
    he died?
  - Then a teaser: "No enemy army ever beat Alexander. Only his own army could stop him."
  - "Let's walk the whole road in order." Then a viewer aid: every date is BC, so a later year has a smaller
    number.
- **Body, strictly in order:**
  - Persia: satrapies, the Royal Road. Macedonia, 20 times smaller. The Greek poleis. Athens burnt 150 years
    earlier.
  - His birth, Aristotle, Bucephalus, Philip's line ("Macedonia is too small for you").
  - Philip's army.
  - Chaeronea. Philip murdered. Thebes razed.
  - Granicus, the Gordian knot, Issus.
  - Tyre, Egypt, Gaugamela.
  - Babylon, Susa, Persepolis. Darius killed.
  - Bactria and Sogdiana. Cleitus.
  - India: Hydaspes and Porus, then the mutiny at the Hyphasis.
  - Down the Indus, the Ocean, Gedrosia.
  - Susa weddings, the Opis mutiny.
  - His death.
- **The answer, 18:58–20:39.** The narrator numbers the reasons:
  1. Philip's army
  2. Persia's weakness (Darius ran twice)
  3. luck
  4. Alexander himself, followed by: "but exactly this reason destroyed the empire, because everything rested on
     one man." That answers question 2.

  Then the successors, Ptolemy down to Cleopatra, and the legacy (Greek cities from Egypt to Afghanistan). No
  subscribe ask and no call to action.

**Devices (each one used deliberately)**
- **Every reason is planted where it happens and numbered there.**
  - "Remember this army. Philip's army is the first reason for Alexander's future victories" (2:40).
  - "Here is Persia's main weakness: the huge army hangs on one king. The king runs, the army runs" (7:38).
  - "Alexander got lucky, and he will get lucky more than once" (6:18).
- **Foreshadow lines:**
  - "the dream of Achilles' glory will nearly cost him his life in the very first battle" (4:15)
  - "here he will do something he will bitterly regret" (13:54)
  - "the next river will be the end of the road, and not because of an enemy" (15:30)
- **Setups paid off by name:**
  - Cleitus saves him at the Granicus; "the same friend who saved the king at the Granicus" is the one he kills.
  - "the edge of the world" is set at 13:12 and paid at 16:36.
  - The fever and the age of 32 close the circle at 18:24.
- **A midpoint recap that turns the story** (12:49): "How did little Macedonia do it? Part of the answer we've
  already seen: Philip's army, the king's flight and luck. But now he faces not the Persians. Ahead: mountains,
  deserts and his own soldiers."
- **Then-and-now** for every ancient place: "today the Dardanelles", "today Lebanon", "today Tyre stands on a
  peninsula", "today Samarkand".
- **Ancient claims set against modern estimates**, in words and on screen: "1 000 000" in red, then a versus card
  reading "50 – 100 000".
- **One relatable comparison per big number:** 50,000 talents in Susa = Athens' income for half a century.
- **One-word sentences at the peaks:** "Назад!" (Back!). The music stops on that word.

## 2. Picture

### The world

- **Base map:** dark grey hillshade land, near-black sea, no baked-in labels.
- **Fills** are flat colours laid over the relief, so the relief shows through, with a thin pale outline.
  - One colour per power, kept for the whole video: Macedon/Alexander magenta, Persia orange, Greek poleis sky
    blue, Porus green.
  - Unconquered remnants turn tan.
  - The successor kingdoms get new colours: Ptolemaic gold, Seleucid teal, Antigonid violet.
- **Hatching** (diagonal stripes) marks subject or allied Greek states.
- **Time on screen:**
  - **Political map 74%.**
  - **Satellite 17%:** battles and sieges, real imagery: green for Greece and the Granicus, turquoise shallows at
    Tyre, pale desert at Gaugamela, night-tinted for the Hydaspes crossing.
  - **Full-screen footage or illustration 9%.**
- **Date pill:** bottom centre, black rounded, heavy yellow numerals ("336 BC", "359 – 336 BC", "≈ 275 BC"). It
  is on screen whenever the map is. It swaps on a single frame (no animation) and fades out under footage.

### The kit of on-screen elements (catalogue sheet sent separately)

- **Place tags:** a white box with black heavy caps (BABYLON). People's tags are the same box in italic.
- **Modern region names** (IRAQ, IRAN, EGYPT): white caps with a soft shadow and no box. They fade in about one
  every 0.45–0.7 s, in reading order.
- **State names:** huge white italic heavy caps with a drop shadow, under an emblem in a diamond (Faravahar for
  Persia, the Vergina sun for Macedon). When a state is named, its outline brightens to cream and runs round the
  border.
- **People on the map:** a cartoon bust in a diamond frame with a thin gold ring, placed at their location.
  Death = a red X over the medallion.
- **Portrait card:**
  - It sits on the right, or the left when the action is on the right: a rounded card with a gold hairline,
    name in heavy italic, years in yellow.
  - Real artworks (the Alexander mosaic, Aristotle's bust) or AI paintings (Darius, Memnon, Roxana, Porus, Bessus,
    Ptolemy, Seleucus).
  - The person's pin pops on the map first; the card comes 0.2–0.5 s later.
- **Cities:** small isometric illustrated city icons with a warm glow when they appear (Pella, Babylon, Susa,
  Persepolis, Tyre). A city burns with small fire sprites and keeps a smoke plume afterwards.
- **Versus card:** two tall cards in the two factions' colours, a portrait or rider, crossed swords between them,
  "≈ 37 000" against "≈ 40 000". The map dims about 30% behind them.
- **Counters and chips:**
  - red casualty chips that count up ("6 000", "30 000");
  - army chips;
  - a "×20" coin comparison (two discs to scale);
  - a "6 M" sarissa scale chip;
  - "50 000" treasure against Athens' "1 000"/year, with a "×50" multiplier;
  - a row of red day ticks ("11" days to the eclipse, "3" days of silence);
  - the empire's lifespan ("550 – 330 BC") laid over Persia as it ends.
- **Battle maps** on satellite:
  - little soldier figures on coloured discs, in rows (phalanx, cavalry, elephants, chariots);
  - a locator minimap top-left;
  - curved white arrows for manoeuvres, a yellow line for the front;
  - dust clouds over the clash;
  - a beaten army's tokens turn red and dissolve into dust.
- **Routes:**
  - Alexander's route: a yellow glowing line with an arrowhead that draws at a steady speed (the whole route from
    Macedon to the Indus draws in about 6 s in the hook).
  - The enemy's route: a dotted red line.
  - Big strategic moves: white curved arrows.
- **Weather on the map:**
  - snow drifting over the Hindu Kush crossing;
  - a sand storm drawn over Gedrosia;
  - the map darkens to night for the eclipse and the night crossings, and a moon disk fades in.
- **Conquest:**
  - The won region fades in pale and see-through, a cream outline runs round it, then it deepens to full colour
    (about 1.8 s).
  - The pale stage alone means "surrendered without a fight" (Egypt, Babylon, the Phoenician coast).
- **Death:** the whole map drains to grey over 0.4 s and holds there with only the X and the date in colour
  (Philip at 3:14, Alexander at 18:43).
- **Reason icons:** round medallions that pop in a row, bottom-left. There are three at the midpoint recap
  (phalanx, fleeing king, luck) and four in the answer, each with a number badge, each triggering its own beat on
  the map.

### Footage

- **32 full-screen inserts**, almost all **3.0–4.4 s** (median about 3.5 s), about one every 39 s. They are
  AI-generated (a small "AI RECONSTRUCTION" tag bottom-left), either cinematic video or sepia illustrations:
  - battles: the phalanx, Chaeronea, the Granicus charge, the Hydaspes elephants;
  - the knot;
  - Darius's family; his letter;
  - the Tyre mole, the fire-ship, the storming;
  - Siwa, the eclipse priests, the night climb;
  - the banquet, the wall leap, the ocean fleet;
  - the desert dead, the helmet of water, the mass wedding, the Opis speech;
  - the deathbed.
- **The camera inside every insert is a slow push-in**, 1.5% a second on median.
- **The same shots return:** the night-Babylon and palace-room shots of the cold open come back at the death
  (18:27, 18:47), which closes the circle visually.
- **Footage as an inset card** on the map (Persepolis burning at 12:17, the Indus delta at 16:38). The story
  stays on the map while the picture plays in a frame.
- **Real photo cards:** Troy, the Persepolis ruins, a silver coin of Alexander as Ammon.

## 3. Motion, measured

### Transitions (from the scene classifier on every frame)

| Change | n | Length | How |
|---|---|---|---|
| Map or satellite → footage | 30 | median 10 frames (5–28) | the camera is already pushing in on the place; the map dims and the footage rises through it (a dip, up to −18/255 luma) |
| Footage → map/satellite | 30 | **exactly 10–11 frames in 23 of 30** (the rest 19–27) | one fixed ≈ 0.37 s dissolve into the map or the satellite ground of the same place, which is already drifting |
| Map ↔ satellite | 21 | the colour swap itself is 4–5 frames | done inside a zoom at its top speed, so the swap hides in the motion |
| Year change | — | labels out 5 frames → date swaps on 1 frame → fills cross-fade 16 frames → new emblems pop | camera holds still for it |
| Hard cut | 1 | — | the only one in 20 minutes |

### Camera (feature tracking, 94% of samples tracked)

- **Moving half the time.** On the maps and satellite (1,127 s) the camera moves 46% of the time: still 53%,
  slow push 27–32%, real move 14–19%.
- **Big moves: 96**, about 5 a minute, a median of 10 s apart.
  - 45 zoom-outs (median ×0.55), 36 zoom-ins (median ×1.76), 15 pans.
  - The fast part lasts about 1 s (Greece dive 1:23.8: 20 frames of travel, settled by frame 30). From first
    motion to dead stop is 2.5–4 s, because of a long soft landing.
  - Speed peaks a third of the way in: a quick start and a long ease-out.
- **Slow pushes between moves: 96**, median 2 s, about 1.3% each, 91% of them pushing in, at 0.5–0.9% a second.
  After a big move lands, the camera keeps creeping in, then settles.
- **The opening is one push:** 0.0 to 4.7 s, from the whole empire toward Babylon, rising to 18% a second at 3 s
  and easing off. Frame 0 is already the empire. The picture lifts out of the dark over 0.8 s and the date pill
  fades in at 0.5–0.8 s.

### Element timings (frame strips)

- **Date pill:** fades in over 10 frames; swaps on one frame.
- **Region labels:** 6-frame fade, one every 13–22 frames.
- **Pin:** a pulsing ring first, then the medallion pops (about 6 frames). A chip wipes out of the medallion's
  side over 5 frames (the age "32").
- **Portrait card:** fades in with a small scale-up over 16 frames, while the map keeps drifting.
- **Versus cards:** both rise in together over 10 frames, and the map dims behind them at the same time.
- **Arrow:** draws head-first in 12 frames, after the units have moved (the cavalry slides 1.2 s, then the arrow
  explains it).
- **Counter** (3:54.6): 44 → 6 000 in 45 frames with a hard ease-out (26% at frame 10, 79% at frame 20, 99.98% at
  frame 44).
- **Day ticks:** one tick every 5 frames.
- **Grey-out:** 12 frames.
- **Conquest fill:** pale 11 frames → outline 20 frames → solid 23 frames.
- **River trace:** 12 frames, then its label pops.

### Say–show sync (18 checks: word time against first frame)

- **Median offset 0 s.** Lands on its word (within 0.25 s): Babylon, Bucephalus, the phalanx footage, the "20",
  the counter starting on "six", Darius, the Granicus, Susa, Roxana, Porus, the Ganges.
- **0.5–1.3 s late** only when a dissolve or a move is still running; the thing lands right after the move.
- **1–1.5 s early** for set-ups: the Persian outline traces on "the biggest state of that time", before the word
  "Persia".

## 4. Sound

- **There is a music score** under the whole video: a low drone (60–80 Hz) with sustained string tones, about 16 dB
  under the voice (music+SFX stem median −36.5 dB against −20.8 dB for the voice).
  - The cue changes with the act: a held drone for the fever and the deaths, a marching drum pulse at about
    92 bpm under Philip's army and the battles.
  - It stops dead on "Назад!" (16:03), leaves a hole, then a new cue starts.
  - The cold open has a thin high whine (4.5 kHz) for the fever that ends with the palace shot.
- **SFX are literal and sit on what is shown,** mostly inside footage or on a battle map:
  - a crowd murmur in the army-assembly shot (3:19);
  - horses and water in the Granicus charge (5:03);
  - a cavalry rumble when the charge moves on the tactical map (5:09);
  - a slash and a cry on the Cleitus illustration (5:19);
  - a rising whoosh into the satellite dive (4:57.5);
  - a deep swell on the eclipse tablet (10:46).
- UI-type sounds for pins and labels are rare.
- Picture events and sound onsets match only a little above chance (a sound within 350 ms of 43% of cuts into
  footage, against 28% at random moments). The score carries the rhythm; effects mark the literal moments.

## 5. Our Alexander video: what we take, what we change

The creator's brief (Dec 7):
- **This reference sets the story, the structure and the picture vocabulary.**
- **Our map animation stays as it is:** the approved documentary map, black-and-white satellite, flat
  highlights.
- **Everything else** takes the Nitish techniques in `nitish_rajput_edit_timing.md` on top.

**Take from this reference**
- The script shape, in this order:
  1. cold open at the end (the fever, 32);
  2. two questions;
  3. "walk the road in order";
  4. reasons planted and numbered where they happen;
  5. foreshadow lines;
  6. a midpoint recap that turns the story;
  7. the numbered answer, where the last reason answers question 2;
  8. the successors and the legacy.
- The writing: short sentences (7 words median), the subject named every time, sources said out loud, ancient
  claim against modern estimate, one relatable comparison per big number, then-and-now for each place.
- One colour per power for the whole video, and the date pill always on screen.
- The conquest fill in three stages (pale → outline → solid), with the pale stage meaning surrender.
- The grey-out for a death.
- Count-up chips, versus cards, day ticks, size comparisons to scale.
- Weather drawn on the map (snow, sand, night).
- People as medallions at their place, with a portrait card when they are introduced.
- Battles on a satellite close-up with token armies and arrows; the beaten army dissolving into dust.
- Footage inserts of 3–4 s, entered through the map (push in, dim, rise) and left with a fixed 11-frame
  dissolve into the same place.
- The opening shots coming back at the death.
- Reason medallions in a row for the recap and the answer.
- The camera grammar:
  - a big eased move about every 10 s, fast in the first third and a long landing;
  - slow push-ins between moves;
  - things landing on their word, or right after the move ends.

**Take from Nitish** (per `nitish_rajput_edit_timing.md` §7)
- His transition set at our 30 fps, used where this reference only dissolves: pop-up and dive moves through the
  map, paper and card wipes for source cards.
- Proof cards and the clipping barrage as our own typeset cards, for the sources this script quotes: Arrian,
  Plutarch, the Babylonian astronomical diary for the eclipse.
- Kinetic numbers.
- His faster rhythm in the hook: a change every 0.5–0.8 s to 0:03 per `HOOK_PLAYBOOK.md`. This reference opens
  with one calm 4.7 s push, so the hook needs our playbook's pace, not its pace.
- His sound placement, with literal SFX only: hits on reveals, a drop into each act, a hole before the big lines
  (our version of the music stopping on "Back!").

**Change for our rules**
- **No music** (creator, Nov 26). The reference leans on its score for rhythm. We carry that with literal effects
  in the places it already uses them (hooves, water, crowd, fire, sword, wind and sand, the eclipse) and with
  sound holes. A literal ambience bed (wind, camp) is the creator's call.
- **India's official boundary.**
  - The India act (Hindu Kush, Taxila, the Hydaspes/Jhelum, the Beas/Hyphasis mutiny, the Indus) is our
    strongest beat for a Hindi audience.
  - Every map that shows the subcontinent needs India's official outline (Natural Earth India point-of-view)
    whenever modern names or borders appear, as the reference does with IRAQ/IRAN.
  - The Hindu Kush crossing and the Jhelum lie in areas where the official boundary differs from other maps, so
    this needs checking frame by frame.
- **Sources:**
  - Satellite only from Sentinel-2 cloudless (credited), relief from AWS Terrain/SRTM, borders from Natural Earth.
  - Real artworks only where public domain and credited (the Alexander mosaic, ancient coins and busts).
  - Everything else from the creator's GPT images and Veo clips: about 30 inserts of 3–4 s at the reference's
    rate. Veo never shows real people, so Alexander, Darius and Porus come from GPT images built into 2.5D.
  - Each AI shot labelled; no Gemini mark (destar every Veo clip).
- **Topic check:** no Hindu-Muslim angle anywhere in this story. Porus is presented as the reference does, "like a
  king".

**Open questions for the creator** before the script:
1. Length: 20 min like the reference, or our ~29 min long-form?
2. Whether to keep both questions or lead with the India act.
3. Whether an ambience bed is allowed under the battle maps.
