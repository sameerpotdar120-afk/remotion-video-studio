# सिकंदर और भारत: intro test edit plan (VO 0:00–1:44)

This is a test of the new editing style on the first 10 paragraphs: the preview, the title, why it matters, and the
three questions. The times are word starts from `words.json` (the 1.10× VO). The cut is about 1:46: 1:44 of VO plus a
1.5 s title beat. Rendered 4K 30 fps.

## The style we're testing

Nitish's grammar (`docs/refs/nitish_rajput_edit_timing.md`), built on our map:
- **Every sentence gets a picture:** the **place** (our map), the **proof** (a source card), a **scene** (GPT in 2.5D
  or Veo), or an **object** (a number, a stamp, a metaphor).
- **Pace:**
  - the picture changes every 1.5–3 s;
  - every 0.5–0.8 s up to 0:03 (`HOOK_PLAYBOOK.md`);
  - frame 0 is the payoff picture;
  - every named thing lands on its word, at offset 0, as in the Alexander reference.
- **Transitions,** at 30 fps:

| Move | Frames | Easing / notes |
|---|---|---|
| Whip | 12 f | `Easing.bezier(0.35,0,0.25,1)` |
| Dissolve | 13 f | |
| Dip | 8 f | |
| White flash | 11 f | |
| Paper tear | 25 f | |
| Number punch-through | 28 f | |
| Strobe | 3 pages in 150 ms | |
| Big camera move | ~1 s fast | ease-out, speed peaking at 1/3 |
| Pop / dive | 20 f / 10 f in, 11 f out | every move into footage goes through the map, out the same way |
| Slow push-in | 0.5–0.9%/s | between moves |

- **Recurring kit,** built in code:
  - the date scrubber along the bottom;
  - name boxes (white, Hindi name with an English line, "AI illustration");
  - FlatHL fills;
  - MapPerson rises;
  - army tokens;
  - our typeset source cards on the G01 papyrus;
  - kinetic type: Hindi in our serif, numbers in a condensed bold;
  - question medallions docked bottom-left for the rest of the video.
- **Sound:** no music. Literal SFX only (Sonniss GDC / Freesound CC0 / Kenney CC0, credited), and one big hit per
  section. Sound gaps before the big lines.

## Shot list

`MAP` = our B&W Sentinel-2 map, India's official boundary on every frame of the subcontinent.

| # | VO time | Words | Picture | In / out | SFX |
|---|---|---|---|---|---|
| 1 | 0.00 | आपने सुना है | **Frame 0:** MAP, the Punjab between the Jhelum and the Beas. Alexander's gold FlatHL stops dead at the Beas; Porus's land is green east of the Jhelum; gold army tokens stand at the Beas with spears lowered toward Alexander. A01 Alexander is already half-risen out of the map. Slow push-in. | cold open | river; low wind |
| 2 | 1.22 | जो जीता वही सिकंदर | The proverb lands word by word (1.22 / 1.42 / 2.02 / 2.26) in white serif, centre; "सिकंदर" gold. | type 6 f per word | a soft paper slap per word |
| 3 | 3.14 | पर भारत में | Whip out to India: the official outline flashes white on "भारत" (3.28). | whip 12 f | whoosh |
| 4 | 4.44 | एक लड़ाई | A crossed-swords pin (G03) stamps onto the Jhelum. | 6 f scale-in | sword clash, short |
| 5 | 5.84 | सेना का हौसला टूट गया | Push into the gold token block at the Beas; on "हौसला" (6.32) the word types over it, and on "टूट गया" (6.76) the word cracks and falls apart while the tokens' gold cracks into grey shards. | hard cut to the crack | shield crack (wood + bronze) |
| 6 | 7.68 | और ये बात कोई भारतीय नहीं | Two small cards slide in: "भारतीय लेखक" gets a red ✕ on "नहीं" (9.06). | card wipe 10 f | stamp |
| 7 | 9.58 | ख़ुद Greek लेखक लिखते हैं | Paper tear into the source card on G01 papyrus: "Plutarch, Life of Alexander 62" (written ~420 years later), with the line "इस लड़ाई ने मक़दूनियों का हौसला तोड़ दिया" highlighting word by word from 10.32. | tear 25 f | ink scratch; papyrus rustle |
| 8 | 11.58 | Persia का शहंशाह Darius | Whip west to Persia: crimson FlatHL; D01 Darius rises at Persepolis with his name box `दारा / Darius III`. | whip 12 f, then a 1 s move | chariot wheels, distant |
| 9 | 14.64 | दो बार भागा | Two crimson dashed flight arrows draw away from Issus and Gaugamela (14.64 / 14.98); a "×2" chip on "भागा" (15.16). | arrow 12 f each | two horse gallops fading |
| 10 | 15.56 | पर Jhelum के किनारे | Big move east (1 s) down to the Jhelum; map → satellite swap in 4 f mid-zoom; the river traces blue (16.10). | big move | the river comes up |
| 11 | 17.34 | एक भारतीय राजा … नहीं भागा | Porus's land fills green (pale → outline → solid, 11/20/23 f). On "नहीं भागा" (19.86) a versus card splits the frame: D01 "भागा ×2" in red against P01's silhouette "डटा रहा" in green. | card 10 f | one deep drum on "नहीं" |
| 12 | 20.30 | (gap) / नाम था, Porus | A 0.4 s sound gap, then P01 Porus rises out of his land (MapPerson, 16 f), and his name box `पोरस / Porus` lands on 21.58. | rise 16 f | elephant trumpet far off on the name |
| 13 | 22.68 | Porus के दो सौ हाथी | E01/E02 elephants step onto the east bank as tokens; PUNCH "200" (23.30) fills the frame and lands as a row of 200 elephant icons along the bank. | punch 28 f | elephant footfalls; one trumpet |
| 14 | 25.02 | सिकंदर के घोड़े नदी पार | Dive through river mist into V01 (horses refusing the water, elephants across); "AI video". | dive 10 f | rain; horses whinnying; trumpet |
| 15 | 28.68 | भारत में ही एक क़िले की दीवार पर | Dive out through the mist (11 f) to the map; whip south down the Indus to the Malli fort pin; on "दीवार" (30.32) a pop of F01a with F01b Alexander on the wall top. | pop 20 f | dust; ladders knocking |
| 16 | 31.86 | एक भारतीय तीर | Strobe of three pages (150 ms): F01a wall → F01b leap → F01c arrow strike. | strobe | arrow whistle at 31.6 |
| 17 | 33.04 | कवच चीरकर … धँस गया | Hold on F01c, slow push; on "धँस" (34.82) a red pulse on the A01 medallion in the corner. | cut | one dull thud; a gap after "गया" |
| 18 | 35.72 | Ganga के उस पार | Fold F01 back down into the map; a big move east across India's outline to the Ganga and Magadha; the Nanda region fills deep saffron-brown. | pop out 11 f, big move | wind over the plain |
| 19 | 40.18 | छह हज़ार हाथियों | PUNCH "6,000" fills the frame and lands as an elephant icon field over Magadha. | punch 28 f | a great drum line far off |
| 20 | 41.04 | हाथियों के साथ इंतज़ार | Dive through dawn dust into V02 (the Nanda army), 2 s; "AI video". | dive 10 f | hundreds of elephants; drums |
| 21 | 43.26 | और Beas नदी के किनारे | Dive out through the dust to the Beas; the river traces (43.36). | dive out 11 f | rain starts |
| 22 | 45.88 | सेना ने अपने ही राजा से | Pop of B01 (B01a camp, B01b soldiers from behind, B01c Alexander facing them, rain layer in code); slow push past the soldiers toward him. | pop 20 f | heavy rain on canvas; mud |
| 23 | 48.42 | बस। | A 0.3 s gap, then the soldiers' pikes come down (B01b layer drops 6 px), and "बस।" punches in white. | cut | one spear-butt thump |
| 24 | 49.20 | अब आगे नहीं | V03 (rain on the camp, 1.5 s), then back out to the map: the gold arrow toward the Ganga snaps backward. | dissolve 13 f, dive out | rain; the snap |
| 25 | 50.94 | सिकंदर के मरने के बाद | The scrubber runs 326 → 323; Alexander's medallion greys (12 f grey-out); the gold breaks into colours. | grey-out 12 f | stone grinding |
| 26 | 53.00 | Seleucus को Chandragupta Maurya | S01 Seleucus rises at Babylon, C01 Chandragupta rises at Pataliputra; versus card (53.0 / 53.8); scrubber `305 ई.पू.` | rise 16 f each | two drums |
| 27 | 55.22 | समझौता | G02 clay seal stamps the centre of the versus card. | 6 f | clay stamp |
| 28 | 56.72 | Kabul से Kandahar तक | The Maurya colour floods west across the Indus; then/now labels `Paropamisadae → आज Kabul` (56.72) and `Arachosia → आज Kandahar` (57.38). | wipe-in 20 f | a long low swell (rumble), no music |
| 29 | 61.06 | तो जिस सिकंदर को … | Slow pull-out to the whole empire: the gold from Greece to the Beas, India beyond; the question types on screen from 65.18 ("…वापस क्यों मुड़ना पड़ा?"). | slow | wind |
| 30 | 67.12 | (+1.5 s title beat) | Dip to black (8 f), then the title card "सिकंदर और भारत" over the B&W Hindu Kush with code snow, 1.2 s, then a dip. **The VO after this moves 1.5 s later in the edit.** | dip 8 f | Hindu Kush wind; one sword drawn |
| 31 | 67.74 | बचपन से हम एक बात सुनते आए हैं | K01 notebook desk; "जो जीता वही सिकंदर" writes itself on the blank page in a schoolchild's pencil hand (70.28–71.60). | dissolve 13 f | pencil on paper |
| 32 | 72.46 | सिकंदर का नाम ही जीत का दूसरा नाम | Kinetic type "सिकंदर = जीत", the "=" landing on "दूसरा नाम" (74.98). | type | a single tap |
| 33 | 76.32 | पर उसकी पूरी कहानी, ख़ासकर भारत वाला हिस्सा | The notebook pulls back and lies on the map board (Nitish's pull-out onto the desk); the camera goes over its edge onto the map; India lifts in a white highlight on "भारत" (78.22). | pull-out 25 f | paper slide |
| 34 | 79.52 | बहुत कम लोग जानते हैं | Everything except India dims to 35%. | 12 f | a gap |
| 35 | 81.20 | आज इस video में … तीन सवालों | Three empty medallion slots slide up into the bottom-left corner on "तीन" (82.44). | slide 10 f | three soft clicks |
| 36 | 84.40 | पहला, Macedonia … ख़त्म कर कैसे पाया? | Medallion 1 fills with G03 crossed swords. Tiny gold Macedonia (85.24) against crimson Persia, drawn to scale from our own polygons; on "ख़त्म" (89.84) the crimson cracks. | 1 s move | stamp; a crack |
| 37 | 91.62 | दूसरा, भारत में … मना कर दिया? | Medallion 2 fills with an E02 elephant. Whip to India (92.40); the Beas tokens lower their pikes again (96.66). | whip 12 f | stamp; spear thump |
| 38 | 97.88 | तीसरा, … बिखरी क्यों | Medallion 3, a crown, splits on "बिखरी" (100.52) while the gold empire breaks into three colours. | 12 f | stone crack |
| 39 | 101.38 | और उसका फ़ायदा भारत में किसने उठाया? | A dark silhouette of C01 rises at Pataliputra with a "?"; the three medallions dock and stay. Hold, then on into chapter 2. | rise 16 f | one deep drum |

## Built here (no request to you)

**Maps**
- EOX Sentinel-2 cloudless in B&W at the house grade: Punjab (the Jhelum–Beas), the Indus to Multan, the Ganga plain
  to Magadha, Persia, Greece–Macedonia, the whole empire.
- AWS Terrain relief for the Hindu Kush title.
- Natural Earth (India point of view) boundaries.
- Rivers traced from Natural Earth.

**In code**
- Army tokens, arrows, number punches, the versus card, name boxes, the scrubber, the medallions, the rain/snow/dust
  layers, kinetic type, the source-card typesetting.

**SFX:** all fetched from Sonniss GDC, Freesound CC0 and Kenney CC0, and listed in the credits.

## Needed from the creator

Everything in `prompts_intro_gpt.md` and `prompts_intro_veo.md`:
- R1–R5, then A01, D01, P01, S01, C01;
- E01, E02, F01a–c, B01a–c, K01, G01–G03;
- V01–V03.

The intro can't be finished without them. In the meantime I build the maps and every code layer, and put grey
placeholders where the images go, so the test can be checked for timing before they arrive.
