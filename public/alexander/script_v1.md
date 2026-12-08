# सिकंदर (Alexander the Great): Hindi long-form, 16:9, script v1 (/yt-script, 7 Dec 2026)

Story and structure follow the Russian reference (`docs/refs/alexander_analysis.md`). The edit follows Nitish Rajput
(`docs/refs/nitish_rajput_edit_timing.md`). The map animation is the core and stays our approved documentary map:
- black-and-white Sentinel-2 satellite;
- FlatHL highlights lying flat on the terrain;
- MapPerson people rising out of their place;
- India's official boundary on every frame that shows the subcontinent.

This is a draft for the creator: their final wording wins.

**Defaults I chose (change any of them):**
- Length: about 21 minutes, the reference's length.
- Both of the reference's questions are kept.
- The India act is the longest act.
- The only ambience is the literal one the picture shows (wind on the Hindu Kush, rain at the Beas, the desert at
  Gedrosia).
- No music.

**Three threads come back on purpose:**
1. "किसी दुश्मन ने नहीं, अपनी सेना ने": the hook, then Granicus, Opis and the Beas.
2. The four reasons. Each is planted in the scene where it happens ("ये याद रखना"), recapped at the midpoint and
   numbered in the answer.
3. "सबसे ताक़तवर को": the last words, which answer question 2 and lead into Chandragupta.

## Hooks (scored with `.claude/skills/yt-script/hookscore.py`, Roman Hinglish)

| | Hook | SPEC | ADDR | STAKES | CURI | BREV | Verdict |
|---|---|---|---|---|---|---|---|
| **A (used)** | Tum jaante ho Sikandar ko koi dushman kabhi nahi hara paya, par Bharat ki Beas nadi par uski apni sena ne use rok diya. | 52 | 76 | 48 | 58 | 100 | **59 WORKABLE** |
| B | Tumne suna hai jo jeeta wahi Sikandar, par 11 saal me koi use rok nahi paya, sirf uski apni sena ne, Bharat me. | 68 | 76 | 36 | 58 | 100 | 55 WORKABLE |

Formula: Contrarian Flip. The scorer has no match for Hindi, so this is my call. The belief everyone holds ("जो जीता
वही सिकंदर", unbeaten) is flipped by one fact: he was stopped in India, by his own men. The proof comes on screen at
0:03–0:05, and the full payoff at the Beas (chapter 13).

Both hooks score weakest on STAKES. We answer it with the picture: frame 0 already shows the empire stopped dead at
the Beas.

## Runtime

3,652 spoken words (Devanagari, counted from `narration_v1.txt`).

| Pace | Runtime |
|---|---|
| 150 wpm (the skill's standard) | 24:20 |
| ~170 wpm (the creator's Russia pace) | 21:30 |
| 117 wpm (the reference's pace) | 31:10 |

The chapter times below are voice only, at the creator's pace (~170 wpm). The planned silences (the gaps before big
lines, the three day-ticks at the Beas, the quote holds) add roughly a minute on top, so the cut runs about 22–23 min.

## Check before the VO is recorded

These figures are the ancient authors' and are said that way in the VO:
- the army at the Hellespont;
- Thebes: 6,000 killed, 30,000 enslaved;
- Porus's ~200 elephants (Arrian 5.15);
- Susa's 50,000 talents;
- the "1,000,000" at Gaugamela.

The modern estimates are said as estimates:
- Issus: ≤100,000;
- Gaugamela: 50,000–100,000.

The eclipse tablet (20 Sep 331 BC, 11 days before Gaugamela) is a real surviving Babylonian astronomical diary. We
show our own GPT image of a tablet, not the museum photo, because those are licensed NC.

The source-card citations (book.chapter) are to be checked against the Loeb/Penguin text when the cards are typeset.

## Edit legend (used in every beat)

**Sources**
- **MAP**: our documentary map, built here.
- **CODE**: built here: cards, numbers, tokens, weather, 2.5D rigs.
- **GPT-nn**: an image the creator makes; prompts come after this script is confirmed.
- **VEO-nn**: a clip the creator makes. Veo never shows real people; everyone named comes from GPT images built into
  2.5D. Every Veo clip is destarred.
- Every AI shot carries "AI illustration" or "AI video".

**Transitions, at our 30 fps** (Nitish timings, Alexander's camera grammar)

| Tag | Move | Length |
|---|---|---|
| POP | the picture stands up out of its place on the board, the camera pushes in | 20 f |
| DIVE | the camera dives in; the map melts into the shot through the scene's own element (dust, smoke, water, snow, fire) | 10 f in, 11 f out, back into the same place |
| MORPH | a Veo first/last-frame morph from the exact map frame, for the biggest moments | — |
| WHIP | blur whip | 12 f |
| DIP | dip to black | 8 f |
| FLASH | white flash | 11 f |
| TEAR | paper tear or card wipe, for source cards | 25 f |
| PUNCH | a kinetic number fills the frame and lands | 28 f |
| STROBE | 3–5 pages in under 200 ms | — |
| CUT | hard cut | — |

**Camera:** a big eased move about every 10 s, fast in its first third and a long landing; a slow push-in between
moves. Everything named lands on its word.

**Sound** (literal SFX only, from Sonniss GDC / Freesound CC0 / Kenney CC0, credited)
- Every drop into an act is a literal impact: a shield hit, a gate, a drum of hooves.
- A hole (silence) before the big lines.
- An ink scratch on every source card.

**Recurring on-screen kit**
- The date pill (`323 ई.पू.`), always on.
- One colour per power for the whole video: Macedon gold, Persia crimson, the Greek cities blue, Porus green, the
  successor kingdoms in their own colours.
- Conquest fill: pale → outline → solid.
- Grey-out for a death.
- Count-up chips, versus cards, day ticks.
- Source cards, typeset (Arrian, Plutarch, Diodorus, the Babylonian diary): Nitish's proof cards, our own type.

---

## Hook (0:00–0:09)

तुम जानते हो, सिकंदर को कोई दुश्मन कभी नहीं हरा पाया। पर भारत में, Beas नदी के किनारे, उसकी अपनी सेना ने उसे
रोक दिया।

[ON SCREEN:
- **Frame 0** is the payoff picture, already pushing in: the black-and-white Punjab at the Beas. Alexander's whole
  empire glows gold from Greece to this river and stops dead at the bank. His army tokens stand at the water,
  facing back toward him. Caption: "सिकंदर".
- "सिकंदर" (0.3 s): Alexander rises out of the map at the river (MapPerson, GPT-01). Shield-hit SFX.
- "कोई दुश्मन" (1.1 s): three enemy medallions flick in along the empire (Darius, the Persian satraps, Porus), each
  crossed with a red X, one every 6 frames.
- "Beas नदी" (3.0 s): the river traces itself blue across the plate, and its label `Beas (Hyphasis)` lands.
- "अपनी सेना" (4.6 s): the tokens lower their spears toward him (CODE), and the gold stops spreading with a thud.]

[SFX: a stone-on-stone hit on frame 0; a river under it; a spear-butt thump on "अपनी सेना"; then a 0.4 s hole.]

## Cold open: the end first (0:09–0:56)

जून, 323 ईसा पूर्व। Babylon। राजमहल के एक कमरे में एक जवान राजा बुखार में पड़ा है। उम्र सिर्फ़ 32 साल। यही है
सिकंदर, जिसे दुनिया Alexander the Great कहती है।

[ON SCREEN:
- WHIP out of the Beas: the camera pulls up and slides west along the gold empire to Babylon. The date pill rolls
  back to `323 ई.पू.`.
- DIVE into the Babylon pin through lamp-smoke: VEO-01, night Babylon, the river and the lamps. Then VEO-02, the
  dark palace room, a curtained bed and a single lamp (no person shown).
- "32 साल": an age chip wipes out of Alexander's medallion.]

[SFX: night crickets and the river in the Veo shot; one oil lamp guttering; a slow, thin breath.]

उसकी सल्तनत Greece और Egypt से शुरू होकर भारत की सीमा तक जाती है। उस वक़्त के Greek लोग जितनी दुनिया जानते थे,
उसका लगभग पूरा हिस्सा।

[ON SCREEN: DIVE back out through the smoke into the map (11 f). A big move out to the whole empire. FlatHL gold
wipes from the centre outward; labels fade in one every 0.5 s in reading order: `Greece`, `Egypt`, `Persia`, `भारत`.
India's official outline is a thin white line on the right edge.]

और सिर्फ़ 11 साल पहले, यही सिकंदर Europe से Asia में कदम रख रहा था, 50 हज़ार से भी कम सैनिकों के साथ।

[ON SCREEN:
- The date pill flips on one frame to `334 ई.पू.`. Labels clear in 5 f; the gold dissolves in 16 f down to a small
  Macedonia; the crimson Persian Empire floods the map.
- An army chip "< 50,000" counts up beside a column of tokens at the Hellespont.]

[SFX: a single frame click on the date flip; a low wind across the strait.]

तो आज दो सवाल। इतने छोटे राज्य के राजा ने दुनिया की सबसे बड़ी सल्तनत को हराया कैसे? और उसके मरते ही, उसकी
अपनी सल्तनत टूटी क्यों?

[ON SCREEN: two question medallions pop into the bottom-left corner: crossed swords, and a crown splitting in two.
They stay docked there for the whole video, like the reference's reason icons.]

[SFX: two wooden stamps on the medallions; a hole after "टूटी क्यों?"]

पूरा रास्ता क्रम से चलेंगे। और एक बात। यहाँ हर साल ईसा पूर्व है, यानी कहानी जितनी आगे बढ़ेगी, साल की संख्या
उतनी छोटी होती जाएगी।

[ON SCREEN:
- CODE: a timeline strip slides up. `356 → 323 ई.पू.`, with the numbers counting DOWN while an arrow moves right.
- On "छोटी", the numbers shrink in size.
- The strip slides away, and the camera dives toward Persia.]

---

## 1. दुनिया की सबसे बड़ी सल्तनत (0:56–1:53)

उस वक़्त की सबसे बड़ी सल्तनत है Persia। Egypt से लेकर सिंधु नदी तक। यानी आज के Pakistan के बड़े हिस्से तक भी
Persia का राज है।

[ON SCREEN:
- A big move.
- The outline of the Persian Empire runs round its border in cream, and the crimson FlatHL lies down over it.
- "PERSIAN EMPIRE" in huge italic caps, with the Faravahar emblem in a diamond (CODE).
- On "सिंधु", the Indus traces blue. The `Hindush` satrapy hatches crimson inside India's official outline region.]

यहाँ के राजा को कहते हैं, शहंशाह, राजाओं का राजा। इतनी बड़ी ज़मीन को हिस्सों में बाँटा गया है, जिन्हें Satrapy
कहते हैं। हर हिस्से पर शहंशाह का एक गवर्नर, Satrap। और राजधानियों को जोड़ती है Royal Road, जिस पर घुड़सवार
संदेशवाहक बहुत तेज़ी से ख़बरें पहुँचाते हैं।

[ON SCREEN:
- A crown medallion at Persepolis.
- The satrapy lines draw in thin white.
- Capital icons pop with a warm glow, one every 0.6 s: Sardis, Babylon, Susa, Ecbatana, Persepolis (GPT-02 isometric
  city set, reused).
- The Royal Road dashes from Sardis to Susa, and a rider token gallops along it (CODE).]

[SFX: a coin-stack chink for the crown; a gallop that runs the length of the road.]

और ये है Macedonia। Greece के उत्तर में एक पहाड़ी राज्य। Persia के सामने एक छोटा सा टुकड़ा। बहुत से Greek तो
Macedonia वालों को आधा जंगली मानते हैं।

[ON SCREEN:
- A WHIP west to Macedonia; the gold FlatHL wipes in.
- CODE: two discs drawn to scale from our own polygons (Macedonia against Persia), with the true ratio, computed
  from the map, written between them.
- A Greek vase-style figure stamps "आधा जंगली" in a rough red stamp (CODE).]

Greeks ख़ुद अलग-अलग आज़ाद शहरों में रहते हैं, जिन्हें Polis कहते हैं। सबसे मशहूर हैं Athens और Thebes। सिकंदर
से करीब 150 साल पहले Persia की सेना ने Athens को जला दिया था। Greeks ये भूले नहीं हैं। पर ये शहर आपस में ही लड़ने
में इतने व्यस्त हैं कि Persia से बदला लेने का वक़्त ही नहीं।

[ON SCREEN:
- The Greek poleis fill blue; Athens and Thebes pins land.
- The date pill flips to `480 ई.पू.` while Athens burns: fire sprites and a smoke plume (CODE). Back to `356 ई.पू.`
- Then small crossed-sword sparks flicker between the Greek cities.]

[SFX: fire crackle on Athens; tiny sword clinks between the cities.]

---

## 2. एक घोड़ा जिसे कोई नहीं साध पाया (1:53–2:26)

356 ईसा पूर्व। Macedonia की राजधानी Pella में सिकंदर पैदा होता है। पिता हैं Macedonia के राजा Philip दूसरे।

[ON SCREEN:
- A dive to Pella; the Pella city icon builds.
- Philip II rises out of the map (MapPerson, GPT-03) and his portrait card slides in on the right: `Philip II,
  382–336 ई.पू.`
- A small baby-crib icon pops at Pella with "356".]

सिकंदर को पढ़ाते हैं Aristotle, Greece के सबसे बड़े दार्शनिकों में से एक। और Greek लेखक Plutarch एक घोड़े का
किस्सा लिखते हैं। नाम था Bucephalus, और उससे सब डरते थे।

[ON SCREEN:
- Aristotle's card (GPT-04 bust, or a public-domain bust photo if its licence checks out).
- TEAR to a source card: "Plutarch, Life of Alexander" in our typeset, with the Bucephalus passage highlighted
  word by word.
- POP: the horse (GPT-05, in parts) stands up out of the board and rears.]

[SFX: ink scratch on the card; one horse whinny and a hoof strike on the POP.]

Plutarch के मुताबिक़ छोटे सिकंदर ने देखा कि घोड़ा अपनी ही परछाईं से डरता है। उसने घोड़े का मुँह सूरज की तरफ़
किया, और उसे साध लिया। तब Philip ने अपने बेटे से कहा, "अपने लायक कोई राज्य ढूँढ, Macedonia तेरे लिए छोटा है।"

[ON SCREEN:
- VEO-03: a black horse's shadow on dry ground swings round as the horse is turned toward the sun (no person
  shown, only a boy's hand on the reins).
- The quote types on screen in white serif, word by word on the VO.
- On "छोटा", the camera pulls back from Macedonia to the whole Persian Empire, and Macedonia shrinks to a speck
  (a PUNCH-style scale drop).]

[SFX: hooves slowing to a walk; the quote lands on a single low drum hit.]

---

## 3. Philip की सेना: पहला कारण (2:26–3:05)

पर उससे पहले, छोटे से Macedonia को ताक़तवर Philip ख़ुद बनाता है। Philip एक नई सेना बनाता है, जो हमेशा तैयार
रहती है, और अच्छी तरह ट्रेन्ड है।

[ON SCREEN: DIVE into Macedonia: our satellite close-up of the Macedonian plain. CODE soldier tokens on gold discs
build in rows, one row every 4 frames.]

[SFX: boots in step, building row by row.]

इस सेना की सबसे बड़ी ताक़त है Phalanx। पैदल सैनिकों की घनी कतारें, हाथ में बहुत लंबे भाले, जिन्हें कहते हैं
Sarissa। एक Sarissa करीब 6 मीटर तक लंबा होता था।

[ON SCREEN:
- MORPH: the token block morphs into VEO-04, a phalanx advancing in dust with a forest of long pikes, as the camera
  pushes in (no faces in close-up).
- Out, DIVE through the dust back to the tokens.
- A `6 मीटर` scale chip: one sarissa drawn against a two-storey house to scale (CODE).]

[SFX: hundreds of pike shafts knocking; a single sarissa whoosh across the chip.]

Phalanx दुश्मन को एक जगह रोक कर रखती है, जैसे भालों की दीवार। और उसी वक़्त भारी घुड़सवार सेना साइड से हमला करती
है। इन घुड़सवारों को कहते हैं, राजा के साथी, Companions।

[ON SCREEN:
- An enemy token block meets the gold wall and stops (dust puffs on contact).
- Cavalry tokens slide in from the left for 1.2 s. Then the white curved arrow draws head-first in 12 frames, around
  the flank.
- A target ring tightens on the enemy flank.]

[SFX: the shock of shields meeting; a hoof rumble rising as the cavalry moves; a dull smash on the flank.]

ये सेना याद रखना। Philip की सेना, सिकंदर की आगे की जीतों का पहला कारण है।

[ON SCREEN:
- A hole in the sound.
- The first reason medallion (a phalanx icon) pops in the bottom-left row with a "1" badge, next to the question
  icons.
- On "याद रखना", the whole frame holds still for 12 frames: the only freeze in the act.]

[SFX: silence, then one deep drum on the "1".]

---

## 4. 20 साल का राजा (3:05–4:18)

338 ईसा पूर्व। Chaeronea नाम की जगह पर Philip, Athens और Thebes की सेना को हरा देता है। बाएँ हिस्से की घुड़सवार
सेना का कमांडर है, 18 साल का सिकंदर।

[ON SCREEN:
- Satellite of Boeotia, with a locator minimap top-left.
- Gold tokens against blue tokens; dust over the clash line.
- A WHIP left: Alexander's medallion rides at the head of the cavalry; an "18" chip.
- VEO-05 (2.5 s), a cavalry charge through dust, entered by DIVE through that dust.]

[SFX: a war horn (one blast); a cavalry charge; the clash.]

Chaeronea के बाद Greek शहर Macedonia की बात मानने लगते हैं। अब Philip, Persia के ख़िलाफ़ जंग का ऐलान करता है,
जले हुए Athens का बदला लेने के नाम पर। एक आगे की टुकड़ी Asia में उतर भी चुकी है।

[ON SCREEN:
- A political map; the Greek cities hatch gold (subject).
- A yellow arrow from Macedonia across the strait.
- A small token group lands on the Asian shore.]

पर 336 ईसा पूर्व में, Philip को उसका अपना ही अंगरक्षक मार देता है। अपनी बेटी की शादी के जश्न में।

[ON SCREEN:
- A red X lands on Philip's medallion.
- The whole map drains to grey over 12 frames and holds grey with only the X and the date in colour (the
  reference's death device).
- GPT-06: a 2.5D wedding-feast hall at Aegae with torches, lamp smoke drifting, and parallax on the pillars; a
  dagger glints in the foreground layer (no gore).]

[SFX: the feast's crowd noise cut off by one dagger scrape; then the room tone alone.]

Macedonia का नया राजा बनता है सिकंदर। उम्र 20 साल। पड़ोसी और Greek शहर सोचते हैं, इतना जवान राजा कमज़ोर
होगा।

[ON SCREEN:
- Colour floods back in.
- Alexander's card: `सिकंदर, 336 ई.पू., 20 साल` (GPT-01 young).
- On "कमज़ोर", red flare icons pop across the north and the south (the revolts).]

उत्तर और दक्षिण, दोनों तरफ़ बग़ावत। सिकंदर बहुत तेज़ चलता है। पहले उत्तर जाकर Danube नदी तक कबीलों को शांत
करता है। इसी बीच Greece में अफ़वाह फैलती है कि सिकंदर उत्तर में मारा गया। तो Thebes बग़ावत कर देता है।

[ON SCREEN:
- A fast route line north to the Danube (traced blue).
- A rumour card slides between the cities: "सिकंदर मारा गया?" in a scribbled Greek-style hand (CODE). It is
  passed from city pin to city pin.]

[SFX: whispers passed from left to right; a quill scratch.]

सिकंदर तेज़ी से सेना लेकर Thebes पहुँचता है। Thebes जीता जाता है, और मिटा दिया जाता है। प्राचीन लेखकों के मुताबिक़
6 हज़ार लोग मारे गए, और 30 हज़ार को ग़ुलाम बनाकर बेच दिया गया।

[ON SCREEN:
- A long white arrow south, in one 1-second move.
- Thebes burns.
- DIVE through smoke into VEO-06: a ruined city smoking at dusk (2.5 s). Out through the smoke.
- The red casualty chip counts 0 → 6,000 in 45 frames with a hard ease-out; then "30,000" builds under it.
- TEAR to a source card: "Diodorus 17.14".]

[SFX: fire roar under the Veo; a heavy stone collapse on the dive; the chips tick only on landing.]

सबक़ सबको समझ आ गया। ज़्यादातर Greek शहर फिर बग़ावत की हिम्मत नहीं करते। अब सिकंदर Persia पर जा सकता है।

[ON SCREEN: a hole; then the Greek cities settle into gold hatching. The camera tilts east toward the strait.]

---

## 5. Asia में पहला कदम (4:18–5:29)

सिकंदर सिर्फ़ Persia से बदला नहीं लेना चाहता। वो अपने पिता से बड़ा बनना चाहता है, और Greek कहानियों के सबसे बड़े
योद्धा Achilles से भी। और Achilles जैसी शान का यही सपना, पहली ही लड़ाई में उसकी जान लेते-लेते रह जाएगा।

[ON SCREEN:
- An Achilles card: a Greek-vase-style figure on a black-figure pot (CODE: drawn, not a museum photo).
- On "जान लेते-लेते", a red pulse ring beats once on Alexander's medallion (foreshadow).]

334 ईसा पूर्व का बसंत। सिकंदर की सेना Hellespont पार करती है, जिसे आज Dardanelles कहते हैं, Europe से Asia
में। प्राचीन लेखकों के मुताबिक़ साथ में करीब 32 हज़ार पैदल और 5 हज़ार घुड़सवार।

[ON SCREEN:
- A dive to the strait with `EUROPE | ASIA` labels.
- A ship token fleet crosses the water.
- "आज Dardanelles" appears as a then/now label pair, the old name over the new.
- Army chips count up: 32,000 and 5,000.]

[SFX: oars and water slapping on hulls; gulls.]

पास ही है पुराना Troy। सिकंदर Achilles की कब्र पर बलि चढ़ाता है, उसी हीरो की, जिससे वो आगे निकलना चाहता है।

[ON SCREEN: POP of GPT-07, a burial mound on the Troad shore at dawn, standing up out of the board; a garland lands on
it (2.5D).]

Persia का शहंशाह Darius तीसरा जल्दी में नहीं है। मक़दूनियों के सामने आते हैं, पश्चिम के Satrap।

[ON SCREEN:
- Darius III rises at Persepolis, far east (MapPerson, GPT-08), with his card on the left.
- The satraps' medallions slide west to the Granicus.
- A versus card: gold "≈ 37,000" against crimson "Satraps" (CODE), with the map dimmed 30% behind it.]

पहली लड़ाई। मई का महीना, Granicus नदी। Persia की घुड़सवार सेना नदी के ऊँचे किनारे पर खड़ी है। मक़दूनियों को
तीर-भालों के बीच नदी पार करनी है। सिकंदर ख़ुद घुड़सवारों को लेकर पानी में उतरता है।

[ON SCREEN:
- A satellite dive. The political fills swap to the satellite in 4 frames at the zoom's top speed.
- The river traces itself; the bank is drawn as a steep shaded edge.
- MORPH: the token wedge into VEO-07, horses plunging into a river, spray, from a low angle.]

[SFX: a whoosh into the dive; water and hooves; arrows hissing overhead.]

लड़ाई में एक Persian घुड़सवार की तलवार सिकंदर के सिर के ऊपर उठती है। वार गिरता, उससे पहले, सिकंदर का दोस्त Cleitus
उस Persian का हाथ काट देता है।

[ON SCREEN:
- A STROBE of three pages (150 ms): the raised sword, Alexander's helmet, Cleitus.
- Then GPT-09: a 2.5D illustration of Cleitus's swing, with dust layers and a motion-blurred blade, entered by WHIP.
- Cleitus's card: `Cleitus "the Black"`.
- Keep this face in the viewer's head: his card returns in chapter 11.]

[SFX: a blade scrape; one cut; the battle roar ducks to a hole for half a second.]

Persia हार जाता है। और Asia के किनारे के Greek शहर, एक-एक करके, सिकंदर के साथ आ जाते हैं।

[ON SCREEN: back on the map. The conquest fill runs pale → outline → solid along the Aegean coast, city by city.]

---

## 6. समंदर की समस्या (5:29–6:31)

पर Persia के पास अब भी ताक़तवर बेड़ा है। सिकंदर Asia में है, और Persian जहाज़ जंग को Greece तक ले जा सकते हैं।
सिकंदर के पास बड़े बेड़े के पैसे नहीं हैं। तो वो अपने जहाज़ वापस भेज देता है, और तय करता है कि बंदरगाह ज़मीन से
जीतेगा। बिना बंदरगाह के Persian बेड़ा खड़ा कहाँ होगा?

[ON SCREEN:
- Crimson ship tokens swarm the Aegean and one arrow aims at Greece.
- On "पैसे नहीं", an empty coin-purse icon.
- Port pins (Miletus, Halicarnassus) close one by one with a padlock icon.
- The Persian ships fade out as each port locks.]

[SFX: a purse dropped on wood; a lock clunk per port.]

अगले बसंत में सेना Gordion शहर में रुकती है। कहानी है कि यहाँ एक पुरानी बैलगाड़ी एक बहुत उलझी गाँठ से बँधी है।
जो ये गाँठ खोलेगा, वो Asia पर राज करेगा। कहानी के मुताबिक़ सिकंदर तलवार से गाँठ काट देता है। एक और किस्सा कहता
है, उसने बस गाड़ी की कील खींच ली। असल में क्या हुआ, कोई नहीं जानता।

[ON SCREEN:
- POP of VEO-08, the ox-cart in a dark shrine with a shaft of light on the knot.
- Then a split card: "तलवार" | "कील", each half with its own icon. On "कोई नहीं जानता", both halves fade to grey.]

[SFX: old rope creaking; one sword ring on "तलवार"; a wooden peg pulled on "कील".]

333 ईसा पूर्व की गर्मियों में Persia का सबसे अच्छा नौसेना कमांडर, Memnon, बीमारी से मर जाता है। समंदर का ख़तरा
कमज़ोर पड़ जाता है। सिकंदर की क़िस्मत ने साथ दिया। और आगे भी कई बार देगी।

[ON SCREEN:
- Memnon's card, then a red X; the crimson ships thin out.
- On "क़िस्मत", the third reason medallion (a horseshoe icon) docks with a "3" badge. The order 1 → 3 is on purpose,
  and the "2" slot stays empty and pulsing.]

पर अब सामने आ रहा है ख़ुद शहंशाह। ऐसी सेना के साथ, जैसी सिकंदर ने अब तक नहीं देखी।

[ON SCREEN: a big move east; Darius's medallion moves; token columns pour out of Babylon, row after row.]

[SFX: a growing march under the whole line; a hole before "शहंशाह".]

---

## 7. Issus: Persia की कमज़ोरी (6:31–8:10)

333 ईसा पूर्व की सर्दियाँ। Darius एक विशाल सेना लेकर आता है। प्राचीन लेखक लाखों Persians की बात करते हैं।
इतिहासकार मानते हैं कि ये संख्या कम थी, शायद एक लाख तक। फिर भी मक़दूनियों से कहीं ज़्यादा।

[ON SCREEN:
- A red "600,000" punches in over Persia (the ancient claim) and gets crossed out.
- A versus card: gold "≈ 40,000" against crimson "≤ 100,000" (estimate).
- TEAR to the source cards "Arrian 2.8" and "modern estimate".]

सेनाएँ पहाड़ों में एक-दूसरे से चूक जाती हैं, और Darius सिकंदर के पीछे पहुँच जाता है। अब Persians, सिकंदर और
Macedonia के बीच हैं। घर का रास्ता कट चुका है।

[ON SCREEN:
- Darius's route draws as a dotted crimson line behind Alexander's gold line through the Amanus mountains.
- On "रास्ता कट चुका", a crimson bar slams across the gold route.]

[SFX: a gate slam on the bar.]

तो सिकंदर सेना मोड़ता है और सीधे Persians की तरफ़ चलता है। लड़ाई Issus के पास होती है, पहाड़ों और समंदर के बीच
एक पतली पट्टी पर। यहाँ Darius की बड़ी सेना फैल ही नहीं सकती।

[ON SCREEN:
- Satellite of the Issus plain. The gap between the mountains and the sea is outlined, and its width chip measures
  the real distance from our plate.
- The Pinarus river traces itself.
- Crimson token rows try to spread and pile up against the mountains.]

पर शुरू में Phalanx के लिए मुश्किल होती है। नदी पार करते हुए कतारें टूट जाती हैं, और Darius के भाड़े के सैनिक
मक़दूनियों को पीछे धकेलने लगते हैं।

[ON SCREEN:
- A gap tears open in the gold line, and crimson presses into it.
- The camera shakes 2 px for 10 frames.]

पर दाईं तरफ़, सिकंदर अपने घुड़सवारों के साथ Persian कतार तोड़ चुका है। और अब वो मुड़ता है बीच की तरफ़, जहाँ
खड़ा है Darius का रथ।

[ON SCREEN:
- The white hook arrow draws in 12 frames, after the cavalry slides.
- A target ring locks on Darius's chariot token.
- GPT-10: a 2.5D shot of the Persian king's chariot with a golden canopy, seen from behind the Macedonian horsemen;
  faces stay small. DIVE in through dust.]

[SFX: hooves rising to a rumble; a chariot's wheels; one war cry.]

Darius अपना रथ मोड़ता है, और भाग जाता है। राजा को भागते देख, पूरी Persian सेना भाग खड़ी होती है। हज़ारों लोग भगदड़
में मारे जाते हैं।

[ON SCREEN:
- Darius's token turns and races off-map.
- Every crimson token flips red and dissolves into dust, back to front, in a wave.]

[SFX: the roar breaks into a stampede; a hole after "भाग जाता है".]

यही है Persia की सबसे बड़ी कमज़ोरी। इतनी बड़ी सेना, एक ही राजा पर टिकी है। राजा भागा, तो सेना भागी।

[ON SCREEN: the camera holds still. The empty "2" slot fills: a fleeing-king medallion docks with a "2" badge. Now
1-2-3 sit in a row.]

[SFX: one deep drum on "2", the same drum as on "1" and "3".]

Persian कैंप में मक़दूनी, Darius की माँ, पत्नी और बेटियों को पकड़ लेते हैं। सिकंदर उनसे इज़्ज़त से पेश आता है। फिर
Darius का ख़त आता है। वो परिवार वापस माँगता है, दोस्ती की बात करता है, और बाद में Euphrates नदी तक की सारी ज़मीन
देने को तैयार हो जाता है।

[ON SCREEN:
- GPT-11: a 2.5D tent interior; the royal women of Persia rise to meet Alexander, with lamp glow and parallax
  (respectful, dignified).
- TEAR to a parchment letter (CODE, Persian-style border). On "Euphrates", the river traces across the map, and
  everything west of it hatches gold.]

[SFX: tent canvas in the wind; a wax seal cracked; paper unfolding.]

सिकंदर इनकार कर देता है। जवाब भेजता है, अब Asia का राजा मैं हूँ। परिवार चाहिए, तो ख़ुद आकर माँगो।

[ON SCREEN: the hatching wipes off. A gold stamp, "इनकार", hits the letter. The camera WHIPs south down the coast.]

[SFX: a stamp hit; the whip whoosh.]

---

## 8. Tyre: समंदर पर सड़क (8:10–9:56)

पर Darius का पीछा करना ख़तरनाक है। जब तक Persia के पास बेड़ा और बंदरगाह हैं, वो पीछे से समंदर के रास्ते वार कर
सकता है। इसलिए सिकंदर दक्षिण की तरफ़ समंदर के किनारे चलता है, Phoenicia के बंदरगाह लेने, यानी आज का Lebanon।
ज़्यादातर Phoenician शहर ख़ुद ही हार मान लेते हैं।

[ON SCREEN:
- A then/now label: `Phoenicia → आज Lebanon`.
- Byblos and Sidon pins go pale gold, which means they surrendered without a fight.]

पर Tyre शहर, सिकंदर को अंदर आने से मना कर देता है। Tyre एक द्वीप पर है, किनारे से करीब एक किलोमीटर दूर। ऊँची
दीवारें, मज़बूत बेड़ा। लोग इसे अजेय मानते थे।

[ON SCREEN:
- A satellite dive to Tyre (Sentinel turquoise shallows rendered in our black-and-white grade, with the water left
  in a faint teal tone).
- The ancient island is outlined offshore; a "~1 km" gap chip.
- The wall ring is drawn in code.]

सिकंदर फ़ैसला करता है, समंदर के ऊपर सड़क बनाएगा। सैनिक पत्थर और लकड़ी डालकर समंदर पाटने लगते हैं। द्वीप से उन पर
तीर बरसते हैं। Tyre वाले एक जलता हुआ जहाज़ बाँध पर छोड़ देते हैं। आग मक़दूनियों के घेराबंदी वाले टावर जला देती है।
हफ़्तों की मेहनत, एक रात में राख।

[ON SCREEN:
- CODE: the mole grows across the strait block by block, with a progress bar of days.
- MORPH: the map into VEO-09, the causeway being built into the sea under arrow fire.
- Night falls on the map (the grade darkens, and the moon disk).
- DIVE through fire into VEO-10, a burning ship ramming the siege towers.
- Out through the smoke: the mole's last third greys out on the map.]

[SFX: stones dropped into water; arrow volleys; the fire-ship's roar; towers collapsing; then waves alone.]

तब सिकंदर अपना बेड़ा जुटाता है। Issus के बाद Phoenicia और Cyprus के राजा उसके साथ आ चुके हैं। उनके जहाज़ Tyre को
समंदर से घेर लेते हैं। जहाज़ों पर लगे बड़े लट्ठे दीवार तोड़ते हैं, और मक़दूनी सीधे जहाज़ों से हमला करते हैं।

[ON SCREEN:
- Cyprus fills pale then gold.
- Gold ship tokens stream out of Sidon and Cyprus and ring the island.
- A ram-strike flash on the wall.
- VEO-11 (3 s), storming from ships, entered by DIVE through sea spray.]

[SFX: a ram boom (three hits, slowing); a breach crash.]

घेराबंदी करीब 7 महीने चलती है। 332 ईसा पूर्व की गर्मियों में Tyre गिरता है। और सिकंदर की वो सड़क हमेशा के लिए रह
गई। आज Tyre कोई द्वीप नहीं है। वो ज़मीन से जुड़ा हुआ है।

[ON SCREEN:
- Day ticks fill to "7 महीने".
- The island flips gold.
- Then the big moment: a slow cross-fade from the 332 BC drawing to today's Sentinel-2 plate. The island is joined
  to the land on the real satellite, and the old mole line sits exactly on today's isthmus.
- The label: `आज`.]

[SFX: a hole; then today's surf and a single gull.]

फिर दो महीने Gaza की घेराबंदी, जो Egypt के रास्ते में है। Egypt कई बार Persia के ख़िलाफ़ बग़ावत कर चुका था। Persian
गवर्नर के पास सेना नहीं, तो Egypt बिना लड़े हार मान लेता है। Egypt वाले सिकंदर को नया फ़राओ मानते हैं।

[ON SCREEN:
- A Gaza siege icon with a 2-month tick bar.
- Egypt fills pale (no fight), then solid gold.
- A pharaoh's double crown lands on Alexander's medallion.]

रेगिस्तान में Siwa नख़लिस्तान के पुजारी सिकंदर को देवता Amun का बेटा कहते हैं। और Mediterranean के किनारे सिकंदर एक
नया शहर बसाता है, Alexandria। ये शहर आगे चलकर पुरानी दुनिया के सबसे बड़े शहरों में से एक बनेगा।

[ON SCREEN:
- POP of VEO-12, a caravan crossing dunes toward palm trees.
- Back on the map: the Alexandria city icon builds on the coast, its street grid drawing itself, and the label
  lands.
- A small "आगे" arrow points forward in time (a setup paid at the end).]

---

## 9. Gaugamela: आख़िरी बड़ी लड़ाई (9:56–12:34)

इस बीच Darius एक नई सेना जुटाता है। पूरी जंग की सबसे बड़ी सेना। 331 ईसा पूर्व के बसंत में सिकंदर Mesopotamia
की तरफ़ बढ़ता है, Tigris और Euphrates के बीच की ज़मीन। Darius एक खुला समतल मैदान चुनता है, Gaugamela गाँव के पास।
ज़मीन को रथों के लिए ख़ास तौर पर समतल किया जाता है। यहाँ Darius की सेना को फैलने की पूरी जगह है।

[ON SCREEN:
- A big move east.
- The Tigris and Euphrates trace blue; the Gaugamela pin lands.
- On "समतल", a satellite dive to the plain. A flattening sweep runs across it (a levelling line drawn in code,
  with dust).]

[SFX: wind over a flat plain; a long drag of something heavy across earth.]

लड़ाई से 11 दिन पहले पूरा चंद्रग्रहण होता है। Babylon के पुजारी इस ग्रहण को मिट्टी की एक तख़्ती पर लिखते हैं, Persia
के राजा के लिए बुरा संकेत। वो तख़्ती आज भी बची है। उस लड़ाई का ये इकलौता लिखा हुआ ब्यौरा है, जो उन्हीं दिनों में लिखा
गया।

[ON SCREEN:
- Day ticks fill 1 → 11 across the top, one every 5 frames.
- The map darkens to night; a red moon disk slides into shadow.
- DIVE into VEO-13: priests on a ziggurat roof under a blood moon (figures small, backs to the camera).
- TEAR to GPT-12: a clay tablet in 2.5D, with a cuneiform line lighting up as the VO reads it. Our own image; not a
  museum photo.]

[SFX: night insects; a stylus pressing into wet clay.]

प्राचीन लेखकों के मुताबिक़ Darius के साथ दस लाख तक सैनिक थे। इतिहासकार इसे बहुत बढ़ा-चढ़ा कर बताया हुआ मानते हैं।
पर Persians फिर भी कहीं ज़्यादा थे। मक़दूनियों के पास पीछे हटने की जगह नहीं। Persia के बीचों-बीच एक हार का मतलब, पूरी
सेना का ख़ात्मा।

[ON SCREEN:
- PUNCH: "10,00,000" fills the frame in red and is crossed out on "बढ़ा-चढ़ा".
- A versus card: gold "≈ 47,000" against crimson "50,000 – 1,00,000".
- On "पीछे हटने की जगह नहीं", the camera pulls back to show the army deep inside crimson on every side.]

1 October। लड़ाई शुरू होती है। Persians पहियों पर लगी धारदार हँसियों वाले रथ छोड़ते हैं। मक़दूनी पैदल सेना रास्ता
दे देती है, रथों को निकल जाने देती है, और फिर सारथियों को ख़त्म कर देती है।

[ON SCREEN:
- MORPH: the token map into VEO-14, scythed chariots charging across a flat plain (wheels with blades, dust, no faces).
- Back on the tokens: the gold lines part into lanes, the chariot tokens run through them, and then the lanes close.]

[SFX: blades whining on the wheels; a chariot rush; a whoosh through the lanes; a clash.]

Persian कतार मक़दूनियों को घेरने के लिए फैलती है, और बीच में एक दरार बन जाती है। सिकंदर अपने घुड़सवारों के साथ
एक तीर की तरह सीधे उसी दरार में घुसता है, Darius की तरफ़। और Darius फिर से भाग जाता है।

[ON SCREEN:
- The crimson line stretches outward, and a gap opens in its centre, highlighted with a white bracket.
- A gold wedge arrow drives through the gap in one 12-frame draw.
- Darius's token turns and flees, a second time. A small "2×" chip appears beside the "2" reason medallion.]

[SFX: a hole; then one horse's breath and a single gallop into the gap; the roar returns as the line breaks.]

राजा के पीछे सेना का बीच का हिस्सा भागता है। पर मक़दूनी बायाँ हिस्सा मुश्किल से टिका हुआ है। सिकंदर पीछा छोड़ता है,
और अपने लोगों की मदद के लिए मुड़ जाता है। Persians पूरे मैदान से पीछे हटते हैं। Gaugamela की जीत Persia की क़िस्मत
तय कर देती है।

[ON SCREEN:
- The left wing flashes amber under pressure; Alexander's arrow U-turns.
- The crimson tokens dissolve to dust across the whole field.
- A big move out.]

इसलिए Babylon बिना लड़े दरवाज़े खोल देता है। फिर Susa राजधानी हार मानती है। प्राचीन लेखकों के मुताबिक़ Susa के ख़ज़ाने
में करीब 50 हज़ार Talent चाँदी थी। Athens की सबसे अच्छी सालों में कमाई होती थी, साल की करीब हज़ार Talent। यानी यहाँ
Athens की आधी सदी की कमाई।

[ON SCREEN:
- The Babylon region fills pale (gates opened), then solid.
- The Susa treasury: a "50,000" silver chip counts up while silver ingots stack in 2.5D (GPT-13 ingot, reused).
- An Athens chip "1,000 / साल"; then "× 50 साल" lands between them.]

[SFX: bronze gates opening; coins pouring.]

सर्दियों में सिकंदर एक पहाड़ी दर्रे से लड़ते हुए Persepolis पहुँचता है, Persian राजाओं की शाही राजधानी। 330 ईसा
पूर्व के बसंत में वो महल जला देता है। इतिहासकार आज भी बहस करते हैं, क्यों। शायद Athens का बदला। या शायद रात की एक
दावत के बाद आग लगी।

[ON SCREEN:
- An inset video card on the map (the reference's device): VEO-15, Persepolis's columned hall burning, framed at the
  top-left while the city pin burns on the map.
- On "क्यों", a split card: "Athens का बदला?" | "दावत?"]

[SFX: a great fire; timber beams falling.]

Darius पूर्व की तरफ़ भागता है। 330 की गर्मियों में उसे उसका अपना ही Satrap, Bessus, मार देता है, और ख़ुद को नया
राजा घोषित कर देता है। सिकंदर Darius को शाही सम्मान से दफ़नाने का हुक्म देता है। हत्यारे को बाद में पकड़कर मौत की
सज़ा देता है। 200 साल से ज़्यादा पुरानी Persian सल्तनत, ख़त्म।

[ON SCREEN:
- Darius's dotted route east; a red X at Bactria.
- Bessus's card.
- DIVE into VEO-16: an abandoned royal wagon on a dusty track with its purple curtains torn (no body).
- Back on the map: the lifespan chip `550 – 330 ई.पू.` lies over Persia, and the crimson drains out of the empire
  region by region, east to west, into gold or grey.]

[SFX: wind over the abandoned wagon; a single crow; a long low hit as the crimson drains.]

---

## 10. आधा जवाब (12:34–13:00)

तो छोटा सा Macedonia, ये सब कर कैसे पाया? आधा जवाब हम देख चुके हैं। Philip की सेना। भागता हुआ राजा। और क़िस्मत।

[ON SCREEN:
- A pull-out to the whole gold empire.
- The three reason medallions lift out of their dock one by one onto the centre of the map, each on its word, then
  settle back.]

[SFX: the same drum three times, quieter each time.]

पर अब सिकंदर के सामने Persians नहीं हैं। आगे हैं पहाड़, रेगिस्तान, और उसके अपने सैनिक।

[ON SCREEN:
- On "पहाड़", the Hindu Kush relief lifts in grey.
- On "रेगिस्तान", a sand haze crosses the south.
- On "अपने सैनिक", the gold army tokens turn their heads, all at once, toward Alexander's medallion. This echoes the
  frame 0 shot.]

[SFX: a hole before "अपने सैनिक"; then one spear-butt thump, the frame 0 sound.]

Greek इतिहासकार Arrian लिखते हैं, सिकंदर को हमेशा कुछ और आगे खींचता रहता था। Greeks सोचते थे कि दुनिया का किनारा
भारत के उस पार है, महासागर पर। सिकंदर दुनिया के किनारे तक पहुँचना चाहता है।

[ON SCREEN:
- TEAR to the source card "Arrian, Anabasis 7.1", highlighted on "आगे".
- Then the Greek world map drawn in code: a flat disc with Ocean around it and India at its eastern rim.
- A yellow arrow runs from Babylon to that rim, and a target reticle sits on the Ocean.]

---

## 11. पहाड़ों की जंग (13:00–14:08)

पर पहले Bactria और Sogdiana। आज का Afghanistan, Uzbekistan और Tajikistan। यहाँ बड़ी लड़ाइयाँ नहीं होतीं। स्थानीय
सरदार घात लगाकर हमला करते हैं, और पहाड़ों में ग़ायब हो जाते हैं। ये जंग करीब तीन साल चलती है।

[ON SCREEN:
- Then/now labels.
- Ambush icons flicker on and off around the gold route, never in the same place twice.
- Day ticks become a 3-year counter.]

[SFX: wind in high passes; distant shouts that cut off; arrows from nowhere.]

एक क़िला एक सीधी खड़ी चट्टान पर है। अंदर के लोग हँसते हैं, इस चट्टान को सिर्फ़ पंखों वाले सैनिक ले सकते हैं। रात
में 300 मक़दूनी रस्सियों से चट्टान पर चढ़ते हैं। करीब 30 गिरकर मर जाते हैं। पर सुबह, ऊपर मक़दूनियों को देखकर
क़िले वाले हार मान लेते हैं।

[ON SCREEN:
- A satellite dive to the Sogdian Rock (relief at high exaggeration, in our grade).
- A wing icon on "पंखों वाले".
- Night grade. VEO-17: climbers on ropes up an icy cliff at night (small figures).
- A "300" chip ticks, then "30" in red.
- At dawn, white flag icons rise on the rock.]

[SFX: rope creak; iron pitons; one falling scream far away; dawn wind.]

और इन्हीं इलाक़ों में सिकंदर एक ऐसा काम करेगा, जिस पर वो बहुत पछताएगा।

[ON SCREEN: a hole. Cleitus's card from chapter 5 fades in as a ghost on the left side.]

मक़दूनी नाराज़ हैं। राजा अब ज़्यादा से ज़्यादा Persian कपड़े पहनता है, Persian रिवाज़ अपनाता है। Maracanda में, यानी
आज के Samarkand में, एक दावत में झगड़ा भड़कता है। नशे में सिकंदर भाले से Cleitus को मार देता है। वही दोस्त, जिसने
Granicus पर राजा की जान बचाई थी।

[ON SCREEN:
- The Maracanda pin with `आज Samarkand`.
- DIVE through torch smoke into VEO-18: an empty feast hall with an overturned cup and spilled wine (no people).
- Back out: a red X on Cleitus's medallion and a grey-out for 12 frames.
- Over the grey, a 1-second FLASH back to the Granicus frame (Cleitus's swing).]

[SFX: the feast noise stops; a spear hitting the floor; silence.]

उसके बाद सिकंदर तीन दिन तंबू से बाहर नहीं आता, और लगभग कुछ नहीं खाता। यहीं वो Roxana से शादी करता है, एक स्थानीय
सरदार की बेटी। इतिहासकार मानते हैं कि इससे सिकंदर स्थानीय सरदारों को साथ लाना चाहता था।

[ON SCREEN:
- Three day ticks.
- Colour comes back.
- Roxana's card (GPT-14) on the right; local chieftain pins turn gold one by one.]

---

## 12. भारत (14:08–15:48)

327 ईसा पूर्व के बसंत में सेना Hindu Kush पहाड़ पार करती है, और भारत में उतरती है।

[ON SCREEN:
- A big move.
- Snow drifts across the whole map (CODE particles) while a white arrow crosses the Hindu Kush.
- India's official outline draws in white on the word "भारत". This is the act's establishing frame, checked frame by
  frame for the boundary.]

[SFX: mountain wind and snow, crunching boots.]

Taxila के राजा Ambhi सिकंदर से लड़ते नहीं, बल्कि तोहफ़ों के साथ उसका स्वागत करते हैं और उसके साथ आ जाते हैं। वही
Taxila, जिसे बाद में Takshashila के नाम से, पढ़ाई और विद्वानों के लिए याद किया जाता है।

[ON SCREEN:
- The Taxila pin builds (GPT-02 city set, Gandhara style).
- Ambhi's medallion goes pale gold, his card reads `आम्भी, तक्षशिला`.
- A small scroll icon for "पढ़ाई".]

326 ईसा पूर्व। सेना Hydaspes नदी पर पहुँचती है, जिसे आज हम Jhelum कहते हैं। वहाँ सिकंदर का सामना होता है भारत के
एक राजा से, Porus। Arrian के मुताबिक़ Porus के पास करीब 200 युद्ध के हाथी थे। इतने हाथी मक़दूनियों ने पहले कभी
नहीं देखे थे।

[ON SCREEN:
- A satellite dive to the Jhelum with the then/now label `Hydaspes → आज Jhelum`.
- Porus's kingdom fills green.
- Porus rises out of his land (MapPerson, GPT-15), dignified, with his card on the left: `पोरस (Porus)`.
- Elephant tokens line the far bank, and a chip counts to 200.
- TEAR to the source card "Arrian 5.15".]

[SFX: elephants trumpeting across the water; the river.]

रात में, तूफ़ान और बारिश के बीच, सिकंदर अपनी सेना का एक हिस्सा नदी के ऊपर की तरफ़ से पार कराता है। सुबह Porus
देखता है, मक़दूनी पहले ही उसके किनारे पर हैं।

[ON SCREEN:
- The grade goes to night blue, with rain streaks and lightning flashes on the map.
- MORPH: the river into VEO-19, boats and horses crossing a river in a storm under lightning.
- At dawn the grade warms, and the gold tokens are already on the green bank.]

[SFX: rain and thunder; oars; a horse swimming; dawn birds.]

हाथी पैदल सैनिकों को कुचलते हैं। पर Phalanx लंबे भालों से हाथियों का सामना करती है। घायल हाथी पलटते हैं, और अपनी ही
सेना को रौंद देते हैं। Porus घायल होता है, और हार मानता है।

[ON SCREEN:
- VEO-20 (3 s), elephants against a pike wall in mud and dust.
- Back on the map: the elephant tokens turn around and run through the green ranks.
- A wound icon on Porus's medallion.]

[SFX: elephants trumpeting; the pike wall; a heavy fall.]

Arrian के मुताबिक़ सिकंदर Porus से पूछता है, तुम्हारे साथ कैसा व्यवहार किया जाए? Porus जवाब देता है, जैसा एक राजा
दूसरे राजा के साथ करता है।

[ON SCREEN:
- A hole.
- GPT-16: a 2.5D shot of Porus standing, wounded but upright, before Alexander, both seen at mid distance. The camera
  slowly pushes in on Porus, not on Alexander.
- The quote types on screen: "जैसा एक राजा, दूसरे राजा के साथ करता है।"]

[SFX: only wind and one elephant far off.]

सिकंदर Porus को उसका राज्य वापस दे देता है, और ऊपर से और ज़मीन भी जोड़ देता है। भारत में ये कहानी कई तरह से सुनाई
जाती है। पर जो लिखा हुआ ब्यौरा आज बचा है, वो Greek लेखकों का है।

[ON SCREEN:
- Porus's green region GROWS on the map as land is added (the reference's device).
- TEAR to three stacked source cards (Arrian, Plutarch, Diodorus) with the label "लिखा हुआ ब्यौरा: Greek स्रोत".]

यहीं सिकंदर का बूढ़ा घोड़ा Bucephalus मर जाता है। उसकी याद में सिकंदर एक शहर बसाता है, और नाम रखता है, Bucephala।

[ON SCREEN: the Bucephalus medallion from chapter 2 returns, then fades to grey; a small city icon builds on the
Jhelum, labelled `Bucephala`.]

[SFX: a single, slow hoof step; then nothing.]

सिकंदर फिर जीत गया। पर अगली नदी उसके सफ़र का आख़िरी पड़ाव बनेगी। और किसी दुश्मन की वजह से नहीं।

[ON SCREEN: a big move east to the Beas; the river traces itself. The camera holds on the exact frame 0
composition, but without the spears yet.]

---

## 13. Beas: सेना ने कहा, बस (15:48–16:29)

सिकंदर आगे Ganga तक जाना चाहता है। Greek लेखक लिखते हैं कि Ganga के उस पार Nanda राज्य की विशाल सेना है, हज़ारों
हाथियों के साथ।

[ON SCREEN:
- A yellow arrow from the Beas toward the Ganga.
- The Magadha region beyond fills with a deep colour, with an elephant icon cluster and the chip "हज़ारों हाथी".
- India's official outline stays on.]

पर Hyphasis नदी पर, जिसे आज Beas कहते हैं, सेना रुक जाती है। सैनिक करीब 8 साल से चल रहे हैं। बारिश, घाव और
लड़ाइयों से थक चुके हैं। और वो आगे जाने से मना कर देते हैं।

[ON SCREEN:
- `Hyphasis → आज Beas`.
- The year counter "334 → 326" ticks: 8 years.
- Monsoon rain streaks; VEO-21, a rain-soaked camp with tents in mud and soldiers huddled (backs only).
- This is the frame 0 shot: the tokens lower their spears toward Alexander.]

[SFX: monsoon rain on tent canvas; mud; coughing far away.]

सिकंदर तंबू में चला जाता है, और इंतज़ार करता है कि सेना अपना फ़ैसला बदले। तीन दिन कैंप में सन्नाटा।

[ON SCREEN: three day ticks, one per 2 seconds (the slowest ticks in the film). The camera does not move.]

[SFX: rain only. No other sound for the three ticks.]

सेना ने फ़ैसला नहीं बदला। तब सिकंदर हुक्म देता है।

[ON SCREEN: a hole of 0.6 s.]

वापस!

[ON SCREEN:
- PUNCH: "वापस!" fills the frame in white.
- The gold arrow toward the Ganga snaps backward.
- The empire's gold stops spreading at the Beas forever. Hook paid.]

[SFX: one huge hit, then the rain comes back.]

सिकंदर वापस पुराने रास्ते से नहीं जाता। सेना जहाज़ों पर और किनारे-किनारे, सिंधु नदी के साथ नीचे उतरती है।

[ON SCREEN: a route draws south along the Jhelum and Chenab into the Indus; ship tokens on the river.]

---

## 14. दुनिया का किनारा (16:29–17:31)

एक क़िले पर हमले में सिकंदर सबसे पहले दीवार पर चढ़ता है, और अंदर कूद जाता है। एक तीर उसकी छाती में धँस जाता है।
कैंप में अफ़वाह फैलती है कि राजा मर गया। पर सिकंदर बच जाता है, और सेना के सामने आता है, ताकि सैनिक अपने ज़िंदा
राजा को देख सकें।

[ON SCREEN:
- The fortress pin (Malli).
- GPT-17: a 2.5D shot of Alexander leaping from a wall into the enemy, with dust and arrows in the air layers.
- An arrow-wound icon on his medallion with a pulsing red ring.
- A grey flicker, then colour returns as he rises.]

[SFX: arrows whistle; one thud; the camp's murmur swelling into a cheer.]

325 ईसा पूर्व में सेना सिंधु के मुहाने पर पहुँचती है। सिकंदर पहली बार महासागर देखता है। वही दुनिया का किनारा।

[ON SCREEN:
- The Indus delta.
- MORPH from the map into VEO-22, the ocean horizon from a delta shore at sunrise, with the fleet at anchor.
- The Greek disc map from chapter 10 flashes once with its target reticle reached (a setup paid).]

[SFX: the ocean.]

बेड़ा किनारे-किनारे Persian Gulf की तरफ़ चलता है। सेना साथ में Gedrosia के रेगिस्तान से होकर चलती है, जो आज
Pakistan और Iran का दक्षिणी हिस्सा है। रेगिस्तान का सफ़र करीब 60 दिन चलता है। पानी और खाना कम पड़ता है। लोग और
जानवर गर्मी और प्यास से मरते हैं। इतिहासकार बहस करते हैं कि कितने मरे, पर मरे हज़ारों।

[ON SCREEN:
- A sand storm drifts over Gedrosia (CODE particles, as in the reference).
- Day ticks to "60".
- VEO-23, dead pack animals in a desert storm.
- The gold token column thins as it crosses.]

[SFX: wind and sand on everything; one camel groan.]

Arrian लिखते हैं, सैनिकों को थोड़ा सा पानी मिला, और वो हेलमेट में भरकर राजा के पास लाए। सिकंदर सबके सामने वो पानी
रेत पर उड़ेल देता है। राजा तब तक नहीं पिएगा, जब तक उसके सैनिकों के पास पीने को नहीं।

[ON SCREEN:
- GPT-18: a 2.5D close shot of a bronze helmet tipping and water falling onto sand in slow motion, with Alexander out
  of focus behind.
- TEAR to the source card "Arrian 6.26".]

[SFX: water poured onto sand; then silence and the wind.]

---

## 15. Susa और Opis (17:31–18:27)

सेना थकी हुई है, और सिकंदर Persians के बीच सहारा ढूँढता है। 324 ईसा पूर्व में Susa में सिकंदर एक बहुत बड़ी शादी
करवाता है। करीब 80 कमांडर Persian घरानों की लड़कियों से शादी करते हैं। सिकंदर ख़ुद Darius की बेटी से शादी करता है।
30 हज़ार Persian जवान मक़दूनी तरीक़े से लड़ना सीखते हैं।

[ON SCREEN:
- A white arrow back to Susa.
- VEO-24, a vast wedding pavilion with lamps and a crowd (no named faces).
- An "80" chip; then "30,000" counts up while gold and crimson tokens mix in one block.]

[SFX: a crowd, cymbals and lamps (literal: the wedding).]

सिकंदर Macedonians और Persians के लिए एक ही सल्तनत चाहता है। पर पुराने मक़दूनी सैनिकों को ये सपना बिल्कुल पसंद
नहीं। Opis शहर में जब सिकंदर घायल और बूढ़े सैनिकों को घर भेजने का ऐलान करता है, तो मक़दूनी समझते हैं कि राजा उनकी
जगह Persians को ला रहा है। सेना बग़ावत कर देती है।

[ON SCREEN: an Opis pin; red riot icons flare around the gold tokens; the spear-lowering animation from frame 0 plays a
third time, smaller.]

[SFX: angry shouting; shields banged.]

सिकंदर भाषण देता है। Arrian के मुताबिक़ वो याद दिलाता है, Philip से पहले तुम चरवाहे थे, खाल पहनकर भेड़ें चराते थे।
और आज इतनी बड़ी सल्तनत के मालिक हो। कुछ दिन बाद सैनिक ख़ुद राजा के तंबू पर आकर माफ़ी माँगते हैं। सिकंदर सेना से सुलह
कर लेता है।

[ON SCREEN:
- TEAR to "Arrian 7.9".
- GPT-19: 2.5D, Alexander on a platform before a sea of spears.
- On "चरवाहे", a quick 3-page STROBE: shepherds → the phalanx → the gold empire.
- The riot icons fade, and the tokens raise their spears.]

---

## 16. Babylon: वापस शुरुआत पर (18:27–19:06)

323 ईसा पूर्व के बसंत में सिकंदर Babylon लौटता है। बेड़ा बनवाता है, और Arabia पर नए अभियान की तैयारी करता है। जून
में एक दावत के बाद सिकंदर को बुख़ार चढ़ता है। हर दिन हालत और ख़राब।

[ON SCREEN:
- Babylon; a yellow arrow aims at Arabia, then fades.
- The date pill reaches `323 ई.पू.`: the same frame as the cold open.
- DIVE into the same VEO-01 and VEO-02 shots from the opening (the circle closes on the same pictures, as in the
  reference).]

[SFX: the same lamp and the same breath as 0:12.]

सैनिक राजा को देखने की ज़िद करते हैं। पुराने सैनिक चुपचाप, एक-एक करके, राजा के बिस्तर के पास से गुज़रते हैं। सिकंदर
अब बोल नहीं पाता। बस सिर उठाकर देखता है।

[ON SCREEN: GPT-20: 2.5D, a line of veterans passing a bed in torchlight. The camera slides along the line; the bed
stays out of focus.]

[SFX: feet on stone, one by one; no voices.]

कुछ दिन बाद सिकंदर की मौत हो जाती है। उम्र 32 साल। मौत की असली वजह आज तक पक्की नहीं। ज़्यादातर इतिहासकार बीमारी
की बात करते हैं, जैसे typhoid या malaria। ज़हर की अफ़वाहें तब भी थीं, पर उसका कोई सबूत नहीं।

[ON SCREEN:
- The whole map drains to grey (the death device), and the "32" chip from 0:20 returns.
- Three cause icons in a row: fever, mosquito, a poison cup with "?". The poison icon greys out on "सबूत नहीं".]

[SFX: a long hole.]

---

## 17. जवाब (19:06–20:05)

सिकंदर 11 साल में दुनिया के किनारे तक पहुँच गया। पर इस दुनिया को सिर्फ़ सिकंदर ख़ुद थाम सकता था।

[ON SCREEN: colour returns; a big move out to the whole empire with a white outline round it; "EMPIRE OF ALEXANDER"
in big italic caps (the same frame as 0:20).]

तो सिकंदर ने आधी दुनिया जीती कैसे? पहला कारण, Philip की सेना। Phalanx ने दुश्मन को रोका, और घुड़सवारों ने
आख़िरी वार किया।

[ON SCREEN:
- Reason medallion 1 lifts to the centre.
- A 2-second replay of the chapter-3 token animation, small and inset.]

दूसरा, Persia की कमज़ोरी। Darius दो बार भागा, और दोनों बार सेना भागी। Darius के मरते ही Persia का कोई केंद्र नहीं
बचा।

[ON SCREEN: medallion 2 lifts with its "2×" chip; Issus and Gaugamela flash as two small insets.]

तीसरा, क़िस्मत। Granicus पर, भारत में, सिकंदर कई बार मर सकता था, पर हर बार बच गया।

[ON SCREEN: medallion 3; wound pins pulse at the Granicus and the Malli fort.]

और चौथा कारण, ख़ुद सिकंदर। वो लड़ाई में सबसे आगे जाता था, दुश्मन से तेज़ चलता था, और एक भी बड़ी लड़ाई नहीं हारा।

[ON SCREEN:
- A new fourth medallion (Alexander's face) docks with a "4" badge.
- All four pulse in a row.]

पर यही चौथा कारण, उसकी सल्तनत को ले डूबा। सब कुछ एक आदमी पर टिका था।

[ON SCREEN:
- The fourth medallion cracks.
- The second question icon (the splitting crown) lifts from its dock, and the crown splits on "एक आदमी".]

[SFX: a hole; one crack of stone.]

सिकंदर का कोई बड़ा वारिस नहीं था। Roxana का बेटा पिता की मौत के बाद पैदा हुआ। सौतेला भाई मानसिक रूप से बीमार था।
प्राचीन लेखकों के मुताबिक़, जब मरते हुए सिकंदर से पूछा गया कि सल्तनत किसको, तो उसने कहा, "सबसे ताक़तवर को।"

[ON SCREEN:
- A family-tree card with two thin branches, both greyed.
- TEAR to the source cards "Arrian 7.26" and "Diodorus 17.117".
- "सबसे ताक़तवर को" types on screen in white serif while the camera pushes in slowly.]

[SFX: a stylus; then silence under the quote.]

---

## 18. सबसे ताक़तवर कौन? (20:05–21:29)

तो सिकंदर के जनरल सल्तनत आपस में बाँट लेते हैं। करीब 40 साल वो एक-दूसरे से लड़ते रहते हैं। आख़िर में तीन बड़े
राज्य बचते हैं। Egypt मिलता है Ptolemy को। उसके वंशज करीब 300 साल Egypt पर राज करेंगे, और उनकी आख़िरी रानी होगी,
Cleopatra। Asia मिलता है Seleucus को। और Macedonia, एक और जनरल Antigonus के वंशजों को।

[ON SCREEN:
- The gold empire cracks along new lines and breaks into colours: Ptolemaic, Seleucid, Antigonid.
- The date pill runs `323 → 301 → ≈ 275 ई.पू.`
- Ptolemy's card on the right, then a Cleopatra silhouette at the end of a dotted dynasty line; Seleucus's card on the
  left.]

[SFX: stone grinding as the empire splits; three clean hits as the kingdoms settle.]

और भारत में? सिकंदर के जाने के कुछ ही साल बाद, एक जवान, Chandragupta Maurya, Punjab से Greek छावनियों को
हटा देता है, और Magadha के Nanda राज्य को भी जीतकर, Maurya साम्राज्य बनाता है।

[ON SCREEN:
- A big move to India's official outline.
- Chandragupta rises out of Pataliputra (MapPerson, GPT-21); his card reads `चंद्रगुप्त मौर्य`.
- A saffron-gold fill floods from Magadha to Punjab and pushes the Greek garrison pins off the map one by one.]

फिर Seleucus भारत की तरफ़ आता है। आख़िर में दोनों के बीच समझौता होता है। Seleucus कई पूर्वी इलाक़े छोड़ देता है,
और बदले में उसे मिलते हैं 500 हाथी।

[ON SCREEN:
- A versus card: Seleucus against Chandragupta.
- Then the border line slides west.
- An elephant chip counts up to "500".
- TEAR to the source card "Strabo 15.2.9".]

[SFX: elephants; the stamp of a treaty seal.]

और यही हाथी, कुछ साल बाद, 301 ईसा पूर्व में Ipsus की लड़ाई में, सिकंदर के जनरलों की जंग का फ़ैसला करने में अहम
बने। यानी सिकंदर की सल्तनत किसे मिलेगी, उसका एक हिस्सा भारत के हाथियों ने तय किया।

[ON SCREEN:
- The elephant tokens march west across the whole map to Ipsus in Anatolia: one long 3-second move.
- The date pill reads `301 ई.पू.`
- MORPH into VEO-25, elephants crashing into a battle line.
- Back out: the Antigonid colour retreats from Asia.]

[SFX: a march that grows the whole way; one huge elephant charge.]

सल्तनत बिखर गई। पर Greek भाषा, Greek शहर, Egypt से Afghanistan तक बने रहे। Alexandria सदियों तक दुनिया के सबसे
बड़े शहरों में रहा। और भारत की सरहद पर, Greek और भारतीय कला मिलकर Gandhara की मूर्तियों में दिखती है।

[ON SCREEN:
- Greek city pins light up from Egypt to Afghanistan (Alexandria, Ai-Khanoum).
- The Alexandria "आगे" arrow from chapter 8 pays off.
- GPT-22: a 2.5D Gandhara-style stone sculpture detail (our own image), lit by a slow sweep.]

सिकंदर को कोई दुश्मन नहीं हरा पाया। तुम्हारे हिसाब से, उसे सबसे ज़्यादा किसने रोका? Porus ने, उसकी अपनी सेना ने,
या उसकी अपनी जल्दबाज़ी ने? कमेंट में एक शब्द में लिखो।

[ON SCREEN:
- The frame 0 composition returns: the Beas, the gold stopped at the bank, and the tokens facing Alexander.
- Three answer chips: "Porus", "सेना", "जल्दबाज़ी".
- A slow pull-out; the date pill fades last.]

[SFX: the river; one spear-butt thump; then the river alone to black.]
