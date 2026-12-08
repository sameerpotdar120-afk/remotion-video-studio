# सिकंदर और भारत: Hindi long-form, 16:9, script v2 (8 Dec 2026)

v2 rewrites v1 on the creator's two notes.

**1. Nitish Rajput's script style** (`docs/refs/nitish_rajput_analysis.md` §1):
- a preview of payoff lines first, then a title card;
- why it matters to us, the questions said out loud, and a promise;
- "इस पूरे game को समझने के लिए…", then a map primer narrated like a tour guide ("ये देखिए", "अगर आप इस map को ध्यान
  से देखोगे");
- places first, then people; years as chapter doors; ages as anchors;
- characters speak, paraphrased into dialogue;
- comparisons to things we know; old names with today's names; proof from the present;
- setups flagged before they pay off; dramatic irony; a foreshadow line opening each act;
- the climax told as a step-by-step reconstruction (the night at the Jhelum);
- a closing argument with one source on screen, and one question to end;
- spoken to the viewer as "आप".

**2. India is the hero.** The video asks why Alexander had to turn back in India, and the answer comes from the Greek
writers themselves:
- **Plutarch** (Alexander 62): the fight with Porus "blunted the Macedonians' courage" and stopped them going deeper
  into India. Porus had about 20,000 foot and 2,000 horse.
- **Arrian** (5.18): Porus, unlike Darius, did not flee. He fought on while any of his men held together.
- **Curtius** (8.13): Porus answered that he would meet Alexander at his border, with his army.
- **Plutarch** (62) lists the Nanda army waiting beyond the Ganga. **Diodorus** (17.84) records the women of Massaga
  fighting.
- An Indian arrow in Alexander's chest at the Malli fort (Plutarch 63).
- **Afterwards:** Chandragupta Maurya, and Seleucus handing over the lands up to Kabul and Kandahar (Strabo 15.2.9),
  for 500 elephants.

Every claim here is in a source we name on screen. Porus lost the battle and we don't say he won. We say what his
fight did, in the words of the people who wrote for Alexander.

**Unchanged from v1:**
- our documentary map is the core (B&W Sentinel-2, FlatHL, MapPerson);
- India's official boundary on every frame of the subcontinent;
- literal SFX only, no music;
- GPT people built into 2.5D; Veo clips have no real people and are destarred;
- AI images and video labelled;
- every transition into footage goes through the map.

The transition tags (POP, DIVE, MORPH, WHIP, DIP, FLASH, TEAR, PUNCH, STROBE) and their frame timings are the legend
in `script_v1.md`.

## Hooks (`hookscore.py`, Roman Hinglish)

| | Hook | SPEC | ADDR | STAKES | CURI | BREV | Verdict |
|---|---|---|---|---|---|---|---|
| **A (opens the video)** | Aapne suna hai jo jeeta wahi Sikandar, par Bharat me sirf ek ladai ke baad uski sena ka hausla toot gaya, ye khud Greek likhte hain. | 52 | 76 | 48 | 58 | 86 | **58 WORKABLE** |
| B | Aap jaante ho jis Sikandar ko Persia nahi rok paya, Porus se ek ladai ke baad uski sena ka hausla kyun toot gaya? | 52 | 76 | 48 | 59 | 100 | 59 WORKABLE (The Question) |
| C (preview line 2) | Aap jaante ho, Persia ka shahenshah Sikandar ke saamne 2 baar bhaga, par Jhelum par Porus aakhir tak nahi bhaga. | 74 | 76 | 36 | 75 | 100 | 58 WORKABLE |

A opens rather than B, although it scores one point lower:
- It is a Contrarian Flip with its own proof. "जो जीता वही सिकंदर" is the thing everyone knows, and "ख़ुद Greek
  लिखते हैं" is the twist with the evidence inside it.
- `HOOK_PLAYBOOK.md` wants the known thing first and no habitual question hook.
- B's question closes the preview instead.

## Runtime

3,601 spoken words (Devanagari, from `narration_v2.txt`).

| Pace | Voice | With the planned silences (~1 min) |
|---|---|---|
| ~170 wpm (the creator's Russia pace) | 21:10 | ~22 min |
| 150 wpm | 24:00 | ~25 min |

The chapter times below are voice only, at ~170 wpm.

India's share of the voice:
- Chapters 9–12 are 1,432 words.
- With Chandragupta and Seleucus in chapter 14, it comes to about 46%.
- The preview is almost all India.

---

## Preview (0:00–1:06)

आपने सुना है, जो जीता वही सिकंदर। पर भारत में सिर्फ़ एक लड़ाई के बाद उसकी सेना का हौसला टूट गया। और ये बात कोई
भारतीय नहीं, ख़ुद Greek लेखक लिखते हैं।

[ON SCREEN:
- **Frame 0** is the payoff, already pushing in: the B&W Punjab. Alexander's gold stops dead at the Jhelum; Porus's
  kingdom lies green on the far bank, with a line of elephant tokens; Porus is rising out of his land (MapPerson,
  GPT-15).
- Our tag "आगे देखिए" sits top-left.
- "जो जीता वही सिकंदर" slams across in white serif.
- On "भारत", India's official outline flashes white.
- On "Greek लेखक", TEAR to a source card, "Plutarch, Life of Alexander 62", with the line highlighting itself.]

[SFX: a stone hit on frame 0; one elephant trumpet far off; an ink scratch on the card.]

Persia का शहंशाह Darius, सिकंदर के सामने से दो बार भागा। पर Jhelum के किनारे एक भारतीय राजा खड़ा था, जो आख़िर तक
नहीं भागा। नाम था, Porus।

[ON SCREEN:
- A versus card: Darius's medallion with "भागा ×2" in red, against Porus's medallion with "डटा रहा" in green.
- Porus's name box lands: "पोरस", with a small "Porus" line, and "AI illustration".]

[SFX: chariot wheels running away; then one deep drum on "Porus".]

Porus के 200 हाथी, जिनके सामने सिकंदर के घोड़े नदी पार करने को तैयार ही नहीं थे।

[ON SCREEN: a satellite dive to the Jhelum. An elephant row counts up to 200, one icon per frame. Horse tokens on the
near bank rear back from the water.]

भारत में ही एक क़िले की दीवार पर, एक भारतीय तीर सिकंदर का कवच चीरकर उसकी छाती में धँस गया।

[ON SCREEN: a STROBE of three pages: the fort wall, the arrow, the breastplate (GPT-17 parts). A red ring pulses on
Alexander's medallion.]

[SFX: an arrow whistle; one thud.]

Ganga के उस पार, Nanda साम्राज्य की सेना, Greek लेखकों के मुताबिक़ 6 हज़ार हाथियों के साथ इंतज़ार कर रही थी।

[ON SCREEN: a big move east across India's official outline to Magadha. PUNCH: "6,000" fills the frame and lands as a
field of elephant icons.]

और Beas नदी के किनारे, दुनिया जीतने निकली सेना ने अपने ही राजा से कह दिया, बस। अब आगे नहीं।

[ON SCREEN: the Beas traces itself in blue. The army tokens turn and lower their spears toward Alexander's medallion.]

[SFX: monsoon rain; a hole; a spear-butt thump on "बस".]

सिकंदर के मरने के बाद, उसके जनरल Seleucus को Chandragupta Maurya के साथ समझौता करना पड़ा, और Kabul से Kandahar
तक के इलाक़े Maurya साम्राज्य को देने पड़े।

[ON SCREEN:
- Chandragupta rises at Pataliputra (GPT-21).
- The Maurya colour floods west past the Indus to Kabul and Kandahar (then/now labels).
- TEAR to "Strabo 15.2.9".]

तो जिस सिकंदर को दुनिया की सबसे बड़ी सल्तनत नहीं रोक पाई, उसे भारत में आकर वापस क्यों मुड़ना पड़ा?

[ON SCREEN:
- A hole; a slow pull-out from the Beas to the whole gold empire, stopped at India.
- DIP to black (8 f).
- Title card: "सिकंदर और भारत", in our serif over the B&W Hindu Kush relief, with snow drifting.]

[SFX: wind over the Hindu Kush on the title; nothing else.]

---

## 1. जो जीता वही सिकंदर (1:06–2:13)

बचपन से हम एक बात सुनते आए हैं, जो जीता वही सिकंदर। मतलब सिकंदर का नाम ही जीत का दूसरा नाम बन गया। पर उसकी पूरी
कहानी, ख़ासकर भारत वाला हिस्सा, बहुत कम लोग जानते हैं।

[ON SCREEN: the phrase sits in kinetic type on the B&W map of the whole Old World, with "सिकंदर" in gold. On "भारत
वाला हिस्सा", India's outline lifts into a white highlight.]

आज इस video में हम तीन सवालों के जवाब ढूँढेंगे। पहला, Macedonia जैसे छोटे से राज्य का राजा, दुनिया की सबसे बड़ी
सल्तनत को ख़त्म कर कैसे पाया? दूसरा, भारत में आकर ऐसा क्या हुआ कि उसकी अपनी सेना ने आगे जाने से मना कर दिया? और
तीसरा, उसके मरते ही उसकी सल्तनत बिखरी क्यों, और उसका फ़ायदा भारत में किसने उठाया?

[ON SCREEN: three question medallions pop into the bottom-left corner, one on each "पहला / दूसरा / तीसरा": crossed
swords, an elephant, a crown splitting in two. They stay docked there for the whole video.]

[SFX: three wooden stamps.]

और एक बात पहले ही साफ़ कर दूँ। इस कहानी का जो लिखा हुआ record आज बचा है, वो ज़्यादातर Greek और Roman लेखकों का है,
जो सिकंदर की तारीफ़ में लिखते थे। तो जहाँ ये लोग भी Porus की तारीफ़ करें, वहाँ आप समझ जाइए कि बात कितनी बड़ी थी।

[ON SCREEN: four source cards fan out like a hand of cards: Arrian, Plutarch, Diodorus, Curtius, each with its date
("लिखा गया: सिकंदर के 300–450 साल बाद"). On "Porus की तारीफ़", one card turns over and shows a gold underline.]

[SFX: cards dealt onto wood.]

और यक़ीन मानिए, अगली बार जब कोई कहेगा जो जीता वही सिकंदर, तो आपको पता होगा कि भारत में actually क्या हुआ था। यहाँ
हर साल ईसा पूर्व है, यानी कहानी जितनी आगे बढ़ेगी, साल की गिनती उतनी कम होती जाएगी।

[ON SCREEN: the timeline scrubber slides up along the bottom, "356 → 323 ई.पू.", counting down while its arrow moves
right. It stays for the whole video.]

---

## 2. Map primer (2:13–3:18)

इस पूरे game को समझने के लिए हमें थोड़ा पीछे जाना पड़ेगा। उससे पहले ये map ध्यान से देख लीजिए।

[ON SCREEN: the home map: the B&W Sentinel-2 world from Greece to the Ganga. We come back to this base map all video
and change one thing per visit.]

ये है Greece। इसके ऊपर ये छोटा सा पहाड़ी इलाक़ा है Macedonia, आज के Greece का उत्तरी हिस्सा। अब इसके right side में
देखिए। ये पूरा लाल इलाक़ा, Egypt से लेकर सिंधु नदी तक, ये है Persian Empire। उस time की दुनिया की सबसे बड़ी सल्तनत। अगर
आप इस map को ध्यान से देखोगे, तो आज के Pakistan का बड़ा हिस्सा भी इसके अंदर आता था।

[ON SCREEN:
- A tour-guide move.
- Each name lands as it is said: Greece fills blue, then a tiny gold Macedonia.
- WHIP right: the crimson outline of Persia runs round its border and the FlatHL lies down inside it.
- On "सिंधु", the Indus traces blue and the Hindush satrapy hatches crimson, with India's official boundary drawn on
  top in white.
- Then/now labels: `Macedonia → आज उत्तरी Greece`.]

Persia का राजा कहलाता था शहंशाह, यानी राजाओं का राजा। और जैसे Mughal बादशाह के नीचे हर सूबे पर एक सूबेदार होता था,
ठीक उसी तरीके से Persia में हर प्रांत पर एक Satrap होता था। और इन सबको जोड़ती थी करीब 2,700 km लंबी Royal Road। पैदल
तीन महीने का ये रास्ता, शाही हरकारे घोड़े बदल-बदलकर करीब एक हफ़्ते में पूरा कर लेते थे।

[ON SCREEN:
- A crown medallion at Persepolis.
- Satrapy lines draw in thin white.
- A comparison card slides in: "बादशाह → सूबेदार" = "शहंशाह → Satrap".
- The Royal Road dashes from Sardis to Susa with a rider token relaying, and a "2,700 km" chip.
- Then two bars: "पैदल ~90 दिन" against "हरकारे ~7 दिन".]

[SFX: a gallop that runs the length of the road, with a horse change every few seconds (hoof stops, restarts).]

अब ये बात याद रखिए। सिकंदर से करीब 150 साल पहले, Persia की सेना Greece में घुसकर Athens को जला चुकी थी। यही बदला
आगे चलकर सिकंदर का सबसे बड़ा बहाना बनता है।

[ON SCREEN:
- The scrubber flips to `480 ई.पू.`; Athens burns (CODE fire sprites, smoke plume).
- On "बहाना", a gold stamp lands over the smoke: "बदला?"
- The scrubber returns to `356 ई.पू.`]

[SFX: fire crackle; one stamp.]

---

## 3. Pella का लड़का (3:18–4:22)

तो देखिए, ये है Macedonia की राजधानी Pella। और यहाँ, 356 ईसा पूर्व की गर्मियों में, राजा Philip दूसरे के घर एक लड़के
का जन्म होता है। नाम रखा जाता है Alexandros। वही, जिसे हम भारत में सिकंदर कहते हैं।

[ON SCREEN:
- The zoom ladder: Greece → Macedonia → the Pella plain → the Pella city icon (GPT-02 set).
- Philip II rises (MapPerson, GPT-03) with his name box.
- A baby icon at Pella with an age card "0".
- "Alexandros → सिकंदर" types and morphs letter by letter.]

13 साल के सिकंदर को पढ़ाने के लिए Philip बुलाता है Aristotle को, उस time के Greece के सबसे बड़े दार्शनिक को। आज के हिसाब
से समझिए, जैसे किसी राजकुमार को दुनिया की सबसे बड़ी university का सबसे बड़ा professor घर आकर पढ़ाए।

[ON SCREEN: age card "13". Aristotle's card (GPT-04). A metaphor prop: a university crest made in code, with the crest
swapping to "Aristotle".]

Plutarch एक मज़ेदार किस्सा लिखते हैं। Philip के पास एक घोड़ा लाया जाता है, Bucephalus। इतना जंगली कि कोई उस पर बैठ ही
नहीं पाता। छोटा सिकंदर देखता है कि घोड़ा अपनी ही परछाईं से डर रहा है। वो उसका मुँह सूरज की तरफ़ घुमाता है, और उसे साध
लेता है। Philip की आँखों में आँसू आ जाते हैं, और वो कहता है, बेटा, अपने लायक कोई राज्य ढूँढ, Macedonia तेरे लिए छोटा है।

[ON SCREEN:
- TEAR to the source card "Plutarch, Alexander 6".
- POP: the horse (GPT-05 in parts) stands up out of the board.
- VEO-03: the horse's shadow swinging round as it is turned to the sun (only a boy's hand).
- Philip's line appears in a speech bubble (AI illustration).
- On "छोटा", PUNCH-style scale drop: Macedonia shrinks to a speck against Persia.]

[SFX: hooves, a whinny, the hooves settling to a walk.]

उस time किसी ने नहीं सोचा था कि ये घोड़ा एक दिन हज़ारों km चलकर भारत की Jhelum नदी तक पहुँचेगा, और वहीं दम तोड़ेगा।

[ON SCREEN: a dotted line races from Pella to the Jhelum in one 1-second move, with the Bucephalus medallion riding it.
A small grey cross waits at the Jhelum. Hold 10 frames, then snap back to Pella.]

[SFX: a single whoosh; a hole.]

---

## 4. Philip की मशीन (4:22–5:17)

अब बात उस चीज़ की, जिसके बिना सिकंदर कुछ भी नहीं था। Philip की सेना। Philip ने Macedonia में ऐसी सेना बनाई, जो पूरे
साल तैयार रहती थी, और जिसकी training किसी मशीन जैसी थी।

[ON SCREEN: DIVE into the Macedonian plain. Soldier tokens on gold discs build in rows, one row every 4 frames.]

[SFX: boots in step, building.]

इसकी सबसे बड़ी ताक़त थी Phalanx। इसे ऐसे समझिए। सैनिकों की 16 कतारें, कंधे से कंधा मिलाकर। और हर सैनिक के हाथ में करीब
6 मीटर लंबा भाला, Sarissa। यानी एक दो-मंज़िला मकान जितना लंबा। सामने से देखो, तो भालों की एक चलती हुई दीवार।

[ON SCREEN:
- MORPH into VEO-04 (a phalanx advancing in dust, a forest of pikes).
- Out by DIVE through the dust.
- A "16 कतारें" chip; the "6 मीटर" scale chip shows a sarissa against a two-storey house.]

[SFX: pike shafts knocking; one sarissa whoosh.]

Phalanx दुश्मन को सामने से रोककर रखती, और उसी वक़्त भारी घुड़सवार सेना, जिन्हें Companions कहते थे, साइड से हमला करती।
जैसे लोहार निहाई पर लोहा रखकर ऊपर से हथौड़ा मारता है, ठीक उसी तरीके से।

[ON SCREEN:
- The enemy block meets the gold wall and stops.
- A metaphor prop: an anvil drawn under the phalanx and a hammer over the cavalry; the cavalry arrow draws in 12
  frames and strikes.
- Then the prop fades and the tokens stay.]

[SFX: shields meet; a hoof rumble; one anvil ring on the strike.]

ये बात मैं आपको इसलिए बता रहा हूँ, क्योंकि यही सेना सिकंदर की जीत की पहली वजह बनती है। और यही Phalanx आगे चलकर, भारत
में, पहली बार एक ऐसी चीज़ से टकराएगी, जो उसने कभी देखी ही नहीं थी।

[ON SCREEN:
- The first reason medallion (a phalanx icon) docks with a "1" badge.
- On "भारत में", a 6-frame FLASH to an elephant silhouette on the Jhelum, then back.]

[SFX: a deep drum on "1"; a faint elephant rumble under the flash.]

---

## 5. 20 साल का राजा (5:17–5:56)

338 ईसा पूर्व आया। Chaeronea की लड़ाई में Philip, Athens और Thebes को हरा देता है। और घुड़सवार सेना के एक हिस्से की
कमान किसके हाथ में थी? 18 साल के सिकंदर के।

[ON SCREEN: a satellite of Boeotia with a locator minimap. Gold against blue tokens. Age card "18". VEO-05 (a cavalry
charge in dust, 2 s), entered by DIVE through the dust.]

[SFX: one war horn; the charge; the clash.]

फिर 336 ईसा पूर्व। Philip अपनी बेटी की शादी के जश्न में है, और उसका अपना ही अंगरक्षक उसे चाकू मार देता है। 20 साल का
सिकंदर Macedonia का राजा बन जाता है।

[ON SCREEN:
- GPT-06: the 2.5D wedding hall at Aegae; torches; a dagger glint in the front layer.
- A red X on Philip's medallion and a 12-frame grey-out.
- Colour returns on "राजा"; age card "20".]

[SFX: feast noise cut off by a dagger scrape; room tone.]

पड़ोसियों को लगा, इतना जवान राजा कमज़ोर होगा। Thebes शहर बग़ावत कर देता है। और सिकंदर क्या करता है? Thebes को
मिट्टी में मिला देता है। Greek लेखकों के मुताबिक़ 6 हज़ार लोग मारे गए, 30 हज़ार को ग़ुलाम बनाकर बेच दिया गया। message
साफ़ था।

[ON SCREEN:
- Revolt flares across Greece.
- A white arrow south in one move.
- DIVE through smoke into VEO-06 (a ruined city at dusk).
- The casualty chip counts to 6,000 in 45 frames with a hard ease-out; then "30,000".
- TEAR to "Diodorus 17.14".]

[SFX: fire; a stone collapse; chips tick only on landing.]

---

## 6. Asia में कदम (5:56–6:41)

अब आता है 334 ईसा पूर्व। सिकंदर की सेना Hellespont पार करती है, जिसे आज Turkey में Dardanelles कहते हैं, यानी Europe से
Asia में। Greek लेखकों के मुताबिक़ साथ में करीब 32 हज़ार पैदल और 5 हज़ार घुड़सवार।

[ON SCREEN: a dive to the strait with `EUROPE | ASIA` labels and the `Hellespont → आज Dardanelles` then/now pair. A ship
token fleet crosses; army chips count up.]

[SFX: oars and water on hulls; gulls.]

पहली बड़ी लड़ाई Granicus नदी पर होती है। लड़ाई के बीच एक Persian घुड़सवार की तलवार सिकंदर के सिर के ठीक ऊपर उठ चुकी है।
वार गिरे, उससे पहले, सिकंदर का दोस्त Cleitus उस Persian का हाथ काट देता है। ये नाम याद रखिए, Cleitus। क्योंकि आगे
चलकर यही दोस्त, सिकंदर के अपने हाथों मारा जाएगा।

[ON SCREEN:
- A satellite dive; the river traces itself.
- MORPH into VEO-07 (horses plunging into a river).
- A STROBE of three pages: the raised sword, the helmet, Cleitus.
- GPT-09, Cleitus's swing in 2.5D; his name box `Cleitus`.
- On "अपने हाथों", a red pulse on Cleitus's card (foreshadow).]

[SFX: water and hooves; a blade scrape; one cut; a hole.]

और यहीं से एक बात दिखनी शुरू होती है। सिकंदर बार-बार मौत के बिल्कुल पास से निकलता है। ये उसकी जीत की तीसरी वजह है,
क़िस्मत। दूसरी वजह अभी आगे आएगी।

[ON SCREEN: the third reason medallion (a horseshoe) docks with a "3" badge. The "2" slot stays empty and pulsing.]

[SFX: the same drum as on "1".]

---

## 7. दो बार भागा शहंशाह (6:41–8:55)

333 ईसा पूर्व। Issus के पास, पहाड़ों और समंदर के बीच एक पतली पट्टी पर, Persia का शहंशाह Darius ख़ुद सिकंदर के सामने आता
है। Darius की सेना कहीं बड़ी है। पर जैसे ही सिकंदर के घुड़सवार Darius के रथ की तरफ़ बढ़ते हैं, Darius अपना रथ मोड़ता है,
और भाग जाता है। राजा को भागते देख, पूरी सेना भाग खड़ी होती है।

[ON SCREEN:
- The satellite Issus plain; the gap between the mountains and the sea is measured from our plate.
- Crimson rows pile up.
- A white hook arrow to Darius's chariot.
- GPT-10 (the chariot from behind the horsemen), entered by DIVE through dust.
- Darius's token flees off the map; every crimson token dissolves into dust in a wave.]

[SFX: hooves rising; chariot wheels; the roar breaking into a stampede.]

यही थी Persia की सबसे बड़ी कमज़ोरी, और सिकंदर की जीत की दूसरी वजह। इतनी बड़ी सेना, एक आदमी पर टिकी थी। राजा भागा, तो
सेना भागी।

[ON SCREEN: the camera holds. The "2" slot fills with a fleeing-king medallion. Now 1-2-3 sit in a row.]

[SFX: the drum.]

Darius की माँ, पत्नी और बेटियाँ पकड़ी जाती हैं। Darius ख़त लिखता है, परिवार वापस दे दो, और Euphrates नदी तक की सारी
ज़मीन ले लो। सिकंदर का जवाब आता है, अब Asia का राजा मैं हूँ। परिवार चाहिए, तो ख़ुद आकर माँगो।

[ON SCREEN:
- TEAR to the parchment letter (CODE).
- On "Euphrates", the river traces and everything west of it hatches gold, then wipes off.
- Alexander's reply in a speech bubble; a gold stamp "इनकार".]

[SFX: a wax seal cracked; paper; a stamp.]

332 ईसा पूर्व में Tyre शहर, जो किनारे से करीब एक km दूर एक द्वीप पर था, सिकंदर को अंदर आने से मना करता है। तो सिकंदर
समंदर के ऊपर सड़क बनवाता है। 7 महीने की घेराबंदी के बाद Tyre गिरता है। और आज भी अगर आप satellite map पर Tyre देखोगे, तो
वो द्वीप नहीं है। वो ज़मीन से जुड़ा हुआ है। सिकंदर की उसी सड़क पर सदियों तक रेत जमती रही।

[ON SCREEN:
- A dive to Tyre.
- The mole grows block by block with a "7 महीने" day bar; MORPH into VEO-09 (the causeway under arrow fire).
- Then a slow cross-fade from our 332 BC drawing to today's Sentinel-2 plate: the old mole line sits exactly on
  today's isthmus. Label `आज`.]

[SFX: stones into water; arrows; then today's surf and a gull.]

Egypt बिना लड़े हार मान लेता है, और वहाँ सिकंदर एक शहर बसाता है, Alexandria। जो आज भी Egypt का दूसरा सबसे बड़ा शहर है।

[ON SCREEN: Egypt fills pale, then gold. The Alexandria icon builds its grid; a chip "आज: Egypt का दूसरा सबसे बड़ा शहर".]

फिर 331 ईसा पूर्व। Gaugamela का खुला मैदान, आज के Iraq में। Greek लेखक Darius की सेना 10 लाख बताते हैं, आज के
इतिहासकार उसे 50 हज़ार से 1 लाख के बीच मानते हैं। सिकंदर के पास करीब 47 हज़ार। Persians पहियों पर हँसिया लगे रथ छोड़ते
हैं, मक़दूनी कतारें रास्ता देकर उन्हें निकल जाने देती हैं। Persian कतार में एक दरार बनती है, सिकंदर तीर की तरह उसमें घुसता
है, और Darius, फिर से भाग जाता है।

[ON SCREEN:
- `Gaugamela → आज Iraq`.
- PUNCH: "10,00,000" in red, crossed out on "50 हज़ार से 1 लाख".
- A versus card.
- MORPH into VEO-14 (scythed chariots).
- The lanes open and close on the tokens; the white bracket on the gap; the gold wedge arrow in 12 frames.
- Darius flees; a "2×" chip appears on the "2" medallion.]

[SFX: blades whining on wheels; a whoosh through the lanes; a hole; one gallop into the gap.]

Babylon दरवाज़े खोल देता है। Susa के ख़ज़ाने में, Greek लेखकों के मुताबिक़, 50 हज़ार Talent चाँदी मिलती है। इसे ऐसे
समझिए, Athens की एक साल की कमाई करीब हज़ार Talent थी। यानी Athens की 50 साल की कमाई, एक ख़ज़ाने में। 330 ईसा पूर्व में
Persepolis का महल जलता है, और कुछ महीनों बाद Darius को उसका अपना ही Satrap मार देता है। करीब 220 साल पुरानी Persian
सल्तनत, ख़त्म।

[ON SCREEN:
- The Babylon region fills pale.
- The silver chip "50,000" counts while ingots stack (GPT-13); an Athens chip "1,000 / साल", then "× 50 साल".
- VEO-15 as an inset card while the Persepolis pin burns.
- A red X at Bactria for Darius.
- The lifespan chip `550 – 330 ई.पू.`; the crimson drains out of the empire region by region.]

[SFX: gates opening; coins pouring; a great fire; a long low hit as the crimson drains.]

---

## 8. आधा हिसाब (8:55–9:31)

तो अभी तक का हिसाब देखें, तो पहले सवाल का जवाब लगभग मिल चुका है। Philip की सेना, भागने वाला शहंशाह, और क़िस्मत।

[ON SCREEN: a pull-out to the gold empire. The three medallions lift onto the map, one per word, and settle back.]

[SFX: the drum three times, quieter each time.]

पर अब सिकंदर के सामने आने वाला था भारत। और यहाँ आते-आते असली दिक्कतें शुरू होती हैं।

[ON SCREEN: a big move east. India's official outline draws itself in white at the edge of the gold. The gold tokens
turn their heads toward it.]

[SFX: a hole; then wind from the Hindu Kush.]

बीच में तीन साल Bactria और Sogdiana में निकलते हैं, यानी आज का Afghanistan, Uzbekistan और Tajikistan। यहाँ के क़बीले
आमने-सामने नहीं लड़ते, घात लगाकर मारते हैं और पहाड़ों में ग़ायब हो जाते हैं। और यहीं Samarkand में, एक दावत में झगड़े के
बाद, नशे में सिकंदर भाले से Cleitus को मार देता है। वही दोस्त, जिसने Granicus पर उसकी जान बचाई थी।

[ON SCREEN:
- Then/now labels.
- Ambush icons flicker around the route; a 3-year counter.
- The Maracanda pin `→ आज Samarkand`.
- DIVE through torch smoke into VEO-18 (an empty feast hall, an overturned cup).
- A red X on Cleitus's medallion with a 1-second FLASH back to the Granicus swing; then a grey-out.]

[SFX: wind; shouts cut off; the feast stops; a spear hits the floor; silence.]

---

## 9. भारत (9:31–10:50)

327 ईसा पूर्व। सिकंदर Hindu Kush पहाड़ पार करता है, और उस time के भारत में उतरता है। आज का Pakistan वाला Punjab और
Khyber Pakhtunkhwa, ये सब उस time के भारत का हिस्सा था। और मज़ेदार बात ये है कि India नाम भी इसी सिंधु नदी से आया।
Persian लोग सिंधु को हिंदु कहते थे, और Greeks ने उसे बना दिया Indos।

[ON SCREEN:
- A big move; snow drifts across the map; a white arrow crosses the Hindu Kush.
- India's official outline in white, checked frame by frame. A thin dotted line marks the ancient region, labelled
  "उस time का भारत".
- On the name, CODE kinetic type: "सिंधु → हिंदु → Indos → India", each word morphing into the next along the Indus.]

[SFX: mountain wind; crunching snow.]

पर भारत में घुसते ही सिकंदर को पहला झटका लगता है। Swat घाटी में Assakenoi लोगों का क़िला, Massaga। यहाँ लड़ते हुए एक
तीर सिकंदर के टख़ने में लगता है। सोचिए, भारत की ज़मीन पर कदम रखते ही पहला घाव। और Diodorus लिखते हैं कि जब Massaga के
आदमी गिरने लगे, तो वहाँ की औरतों ने उनके हथियार उठा लिए, और आख़िर तक लड़ीं।

[ON SCREEN:
- A satellite dive to the Swat valley; the Massaga fort drawn in code.
- An arrow-wound pin on Alexander's ankle (the medallion flickers red).
- TEAR to "Arrian 4.26".
- GPT-23: 2.5D, the women of Massaga on the walls with shields and spears, dust in the layers ("AI illustration").
- TEAR to "Diodorus 17.84".]

[SFX: an arrow thud; wind over the wall; spears struck on shields.]

फिर आता है Taxila, यानी तक्षशिला, जिसे परंपरा दुनिया के सबसे पुराने विद्या-केंद्रों में गिनती है। यहाँ के राजा Ambhi की,
Jhelum के पार वाले राजा Porus से पुरानी दुश्मनी थी। तो Ambhi ने सोचा, दुश्मन का दुश्मन दोस्त। उसने सिकंदर को तोहफ़े दिए,
और रास्ता दे दिया। भारत के इतिहास में Ambhi को इसी वजह से अच्छे शब्दों में याद नहीं किया जाता।

[ON SCREEN:
- The Taxila city builds (Gandhara style).
- Ambhi's medallion turns pale gold; his name box reads `आम्भी, तक्षशिला`.
- A dotted rivalry line crackles between Taxila and Porus's green kingdom.]

अब सिकंदर Porus को संदेश भेजता है, आकर मुझे नज़राना दो, और मेरे सामने झुको। और Porus का जवाब आता है, मैं आपसे ज़रूर
मिलूँगा। अपनी सरहद पर। और अपनी सेना के साथ।

[ON SCREEN:
- A messenger token rides to the Jhelum.
- The reply types in a speech bubble from Porus's medallion, word by word, on the VO.
- On "अपनी सेना के साथ", the green kingdom fills solid and the elephant row stands up along the bank.
- TEAR to "Curtius 8.13".]

[SFX: hoofbeats; then elephants trumpeting in a line, left to right.]

---

## 10. Jhelum की वो रात (10:50–14:53)

अब ये map ध्यान से देखिए। ये है Jhelum नदी, Greeks इसे Hydaspes कहते थे। ये 326 ईसा पूर्व की गर्मियाँ हैं। Himalaya की
बर्फ़ पिघल रही है, बारिश शुरू हो चुकी है, और नदी पूरे उफ़ान पर है। इस तरफ़ सिकंदर। उस तरफ़ Porus।

[ON SCREEN:
- The reconstruction act starts. A satellite plate of the Jhelum in our grade, with `Hydaspes → आज Jhelum`.
- The river swells (the blue widens 30%).
- Gold camp on the west bank, green camp on the east.
- A clock appears top-right and the scrubber reads `326 ई.पू.`]

[SFX: a heavy river; rain starting.]

Arrian के मुताबिक़ Porus के पास करीब 30 हज़ार पैदल, 4 हज़ार घुड़सवार, 300 रथ और 200 हाथी थे। और Porus का plan simple
था, पर ज़बरदस्त। नदी के किनारे हाथी खड़े कर दो। घोड़े हाथी की गंध और आवाज़ से डरते हैं। तो सिकंदर के घुड़सवार नदी पार
ही नहीं कर पाएँगे।

[ON SCREEN:
- Porus's army as icon rows that count up in turn: 30,000 / 4,000 / 300 / 200.
- The elephants march to the bank and spread along it.
- A horse token on the west bank rears whenever an elephant faces it.
- TEAR to "Arrian 5.15".]

तो सिकंदर एक चाल चलता है। रात-रात भर उसके घुड़सवार किनारे पर शोर मचाते, ऐसे जैसे अभी हमला होगा। Porus हर बार अपने हाथी
लेकर सामने आ जाता। कई रातों तक यही चलता रहा। और फिर Porus ने इस शोर पर ध्यान देना छोड़ दिया।

[ON SCREEN: night grade. Three short loops, each faster than the last: gold torches flare on the bank → green elephants
rush to face them → the torches go out. On the third loop the elephants don't move. Night counter: "रात 1, 2, 3…"]

[SFX: shouts and trumpets in the dark, three times, each shorter.]

और फिर आती है वो रात। तूफ़ान, बिजली, मूसलाधार बारिश। मुख्य कैंप में Craterus को छोड़ दिया जाता है, ताकि Porus को लगे
कि पूरी सेना वहीं है। और सिकंदर करीब 27 km ऊपर जाकर, एक जंगल वाले द्वीप की आड़ में, नदी पार करता है। साथ में करीब 5
हज़ार घुड़सवार और 6 हज़ार पैदल।

[ON SCREEN:
- Rain streaks; lightning flashes light the whole plate for 2 frames at a time.
- A decoy flag over the main camp ("Craterus").
- A gold route runs upstream with a "27 km" distance ring.
- The wooded island is outlined.
- MORPH into VEO-19 (boats and horses crossing in a storm).
- The clock jumps to "रात".]

[SFX: rain and thunder; oars; horses swimming.]

पर यहाँ एक दिक्कत हो जाती है। जिसे वो दूसरा किनारा समझ रहे थे, वो असल में एक और द्वीप निकलता है। सैनिक छाती तक पानी में
चलकर, किसी तरह पार पहुँचते हैं।

[ON SCREEN: a top-down plan. A second island highlights in amber; a cross-section card shows a soldier token in water up
to the chest line, with the "छाती तक" chip.]

[SFX: wading through deep water; a horse snorting.]

सुबह होती है। Porus को ख़बर मिलती है, और वो अपने बेटे को 2 हज़ार घुड़सवार और 120 रथों के साथ भेजता है। पर बारिश से ज़मीन
कीचड़ बन चुकी है, और रथ उसमें धँस जाते हैं। इस लड़ाई में Porus का बेटा मारा जाता है।

[ON SCREEN:
- The clock reads "सुबह"; the grade warms.
- Green chariot tokens race north, then sink: their wheels sink into a brown mud texture.
- The son's small medallion gets a red X.
- TEAR to "Arrian 5.15".]

[SFX: chariot wheels sucking in mud; a horn cut short.]

अब Porus के सामने सबसे मुश्किल फ़ैसला है। पीछे Craterus की सेना, सामने सिकंदर। Porus कुछ हाथी पीछे छोड़ता है, और बाकी
सेना लेकर सिकंदर की तरफ़ बढ़ता है। एक समतल, रेतीली ज़मीन चुनता है। और सबसे आगे, करीब 30-30 मीटर के फ़ासले पर, हाथी
खड़े करता है। Greek लेखक लिखते हैं, दूर से Porus की सेना ऐसी लग रही थी, जैसे किसी शहर की दीवार हो, और हाथी उसके बुर्ज।

[ON SCREEN:
- A top-down plan; dashed boundaries; a split arrow (a few elephants back toward Craterus).
- The main green line forms with elephants at regular gaps and a "30 m" spacing chip.
- On "शहर की दीवार", a metaphor prop: a city wall drawn in thin white over the line, the elephants becoming its
  towers, then fading back.]

[SFX: elephants' feet, heavy and slow; one trumpet.]

सिकंदर हाथियों के सामने सीधे नहीं जाता। पहले अपने घुड़सवारों से Porus की cavalry पर हमला करता है, और उसका जनरल Coenus
पीछे से घेर लेता है। फिर Phalanx हाथियों से भिड़ती है। और यहाँ पहली बार दुनिया की सबसे ताक़तवर सेना को समझ आता है कि
भारत क्या है।

[ON SCREEN:
- The gold cavalry slides; Coenus's arrow curls round the rear in 12 frames.
- The gold phalanx advances on the elephant line.
- On "भारत क्या है", a hole, and the camera pushes in on the green line.]

हाथी कतारों को कुचलते हैं, सैनिकों को सूँड़ में उठाकर ज़मीन पर पटकते हैं। मक़दूनी महावतों पर तीर चलाते हैं, कुल्हाड़ियों से
हाथियों की सूँड़ पर वार करते हैं। घायल हाथी बेक़ाबू होकर दोनों तरफ़ के सैनिकों को रौंदने लगते हैं।

[ON SCREEN:
- MORPH into VEO-20 (elephants against a pike wall in mud and dust, 3 s).
- Back on the map, the gold phalanx buckles in two places.
- Then some elephant tokens spin and run through both lines.
- TEAR to "Diodorus 17.88".]

[SFX: elephants trumpeting; pikes snapping; the roar.]

और इस पूरी लड़ाई में Porus क्या करता है? Arrian, जो सिकंदर की तारीफ़ में किताब लिख रहे थे, ख़ुद लिखते हैं, Porus,
Darius की तरह भागा नहीं। जब तक उसकी सेना का एक भी हिस्सा लड़ रहा था, वो अपने हाथी पर डटा रहा। दाएँ कंधे में घाव लगने के
बाद ही उसने हाथी मोड़ा।

[ON SCREEN:
- A hole.
- The FLASH split: the left half replays Darius's token fleeing (Issus); the right half shows Porus's token holding
  in the middle of the field.
- TEAR to "Arrian 5.18" with the line highlighting word by word.
- GPT-16a: Porus on his elephant, wounded and upright, in 2.5D, with smoke and dust layers.]

[SFX: the battle drops to a low rumble under the quote; one elephant's breath.]

सिकंदर Porus के पास Ambhi को भेजता है, हथियार डालने का संदेश लेकर। और Porus, घायल होने के बावजूद, Ambhi को देखते ही उस
पर भाला चलाने के लिए हाथी मोड़ देता है। सोचिए, Porus को सिकंदर से इतनी नफ़रत नहीं थी, जितनी अपने ही देश के उस राजा से,
जो दुश्मन के साथ खड़ा था।

[ON SCREEN:
- Ambhi's medallion slides up to Porus's.
- Porus's token turns sharply toward it, with a spear arrow in 8 frames; Ambhi's token jerks back.
- TEAR to "Arrian 5.18".]

[SFX: an elephant's rush; a spear whoosh; a hole.]

फिर सिकंदर ख़ुद आगे आता है। Greek लेखक लिखते हैं कि Porus बहुत लंबे-चौड़े थे, करीब सवा दो मीटर। सिकंदर पूछता है, बताओ,
तुम्हारे साथ कैसा व्यवहार किया जाए? और Porus का जवाब, वैसा, जैसा एक राजा दूसरे राजा के साथ करता है।

[ON SCREEN:
- GPT-16: 2.5D, Porus standing wounded but upright before Alexander. The camera pushes in on Porus, not Alexander.
- A height chip `~2.3 m` beside him.
- The answer types in white serif, word by word.
- TEAR to "Arrian 5.19".]

[SFX: only wind and one elephant far off.]

और इस जवाब का असर देखिए। सिकंदर Porus को उसका राज्य वापस देता है, और उसमें और इलाक़े जोड़ देता है। सोचिए, जिस सिकंदर ने
Thebes को मिट्टी में मिला दिया था, Persia का महल जला दिया था, वो भारत के एक राजा को उसका राज वापस दे रहा है, और बड़ा करके।

[ON SCREEN:
- Porus's green region grows on the map as land is added.
- A quick STROBE of three insets: Thebes smoking, Persepolis burning, Porus's kingdom growing.]

और इसी लड़ाई के बाद, Plutarch के मुताबिक़ ज़्यादातर लेखक कहते हैं घावों की वजह से, Bucephalus दम तोड़ देता है। वही घोड़ा,
जो Pella से चला था। सिकंदर उसकी याद में Jhelum के किनारे एक शहर बसाता है, Bucephala।

[ON SCREEN: the Bucephalus medallion arrives on the dotted line from chapter 3 and reaches the grey cross waiting at the
Jhelum. It greys. A small city icon `Bucephala` builds.]

[SFX: one slow hoof step; nothing.]

---

## 11. हौसला टूट गया (14:53–17:19)

अब असली बात। Greek लेखक अपनी तरफ़ के नुक़सान बहुत कम बताते हैं। पर उसके बाद जो हुआ, वो कुछ और ही कहानी कहता है। Plutarch
साफ़ लिखते हैं, Porus के साथ इस लड़ाई ने मक़दूनियों का हौसला तोड़ दिया, और उन्हें भारत में आगे बढ़ने से रोक दिया। क्योंकि
Porus के पास सिर्फ़ 20 हज़ार पैदल और 2 हज़ार घुड़सवार थे, और उसे पीछे धकेलने में ही उनकी ये हालत हो गई थी।

[ON SCREEN:
- The closing source card of the act, full frame: "Plutarch, Life of Alexander 62", our typeset. Its key line
  highlights in gold: "इस लड़ाई ने मक़दूनियों का हौसला तोड़ दिया".
- The numbers "20,000 / 2,000" stand under it.]

[SFX: an ink scratch; a deep hit on "हौसला तोड़ दिया".]

तो आगे Ganga के उस पार क्या था? Plutarch लिखते हैं, वहाँ Gangaridai और Prasii के राजा, यानी Magadha का Nanda
साम्राज्य, 2 लाख पैदल, 80 हज़ार घुड़सवार, 8 हज़ार रथ, और 6 हज़ार हाथियों के साथ इंतज़ार कर रहे थे।

[ON SCREEN:
- A big move east across India's official outline: the Beas → the Ganga → Magadha.
- Then/now: `Prasii → प्राच्य, Magadha`.
- The Nanda army counts up in four icon rows: 2,00,000 / 80,000 / 8,000 / 6,000.]

[SFX: a great distant drum line; elephants by the hundred.]

अब मक़दूनी सैनिकों ने हिसाब लगाया। अगर 200 हाथियों वाले एक राजा से लड़ने में ये हाल हुआ, तो 6 हज़ार हाथियों से लड़ने में
क्या होगा?

[ON SCREEN: a numbers object: one icon block of 200 elephants on the left; on "6 हज़ार", the right side fills with 30
blocks the same size, which push the left block out of frame.]

[SFX: a hole; then a single elephant trumpet.]

326 ईसा पूर्व, बारिश का मौसम। सेना Beas नदी पहुँचती है, Greeks इसे Hyphasis कहते थे। सैनिक करीब 8 साल से घर से दूर
हैं। Diodorus लिखते हैं कि 70 दिन तक लगातार बारिश होती रही। कपड़े फट चुके थे, घोड़ों के खुर घिस चुके थे, हथियार कुंद हो चुके
थे।

[ON SCREEN:
- `Hyphasis → आज Beas`.
- The year counter "334 → 326": 8 years.
- Rain day ticks run fast to "70".
- VEO-21: a rain-soaked camp (backs only).
- Three icons grey out one by one: torn cloth, a worn hoof, a blunt blade.
- TEAR to "Diodorus 17.94".]

[SFX: monsoon rain on tent canvas; mud.]

सिकंदर सेना के सामने भाषण देता है, आगे चलने के लिए। पर कोई कुछ नहीं बोलता। फिर उसका पुराना जनरल Coenus खड़ा होता है, और
कहता है, महाराज, जितने लोग Greece से आपके साथ चले थे, उनमें से बहुत कम बचे हैं। हर सैनिक बस एक बार अपने माँ-बाप, बीवी-बच्चों को देखना चाहता है।

[ON SCREEN:
- GPT-24: 2.5D, Coenus stepping out of the ranks in the rain, with the army behind him.
- His name box `Coenus`; the speech types in a bubble.
- TEAR to "Arrian 5.27".]

[SFX: rain; a murmur rising after his line; a few men weeping (low, literal).]

सिकंदर तीन दिन तक अपने तंबू में बंद रहता है, इस उम्मीद में कि सेना अपना फ़ैसला बदलेगी। पर सेना नहीं बदलती। तब वो देवताओं
को बलि चढ़ाता है, और संकेत बुरे आते हैं। अब सिकंदर के पास इज़्ज़त बचाने का बहाना था। और वो हुक्म देता है।

[ON SCREEN:
- Three day ticks, one every 2 seconds, with the camera fixed on the tent.
- Then a sacrifice-smoke icon turns black on "संकेत बुरे".
- A 0.6 s hole.]

[SFX: rain only for the three ticks.]

वापस!

[ON SCREEN:
- PUNCH: "वापस!" fills the frame in white.
- The gold arrow toward the Ganga snaps backward.
- The empire's gold stops at the Beas forever: the frame 0 picture, paid.]

[SFX: one huge hit; the rain comes back.]

जाने से पहले Beas के किनारे वो 12 बड़ी वेदियाँ बनवाता है। और Plutarch एक और मज़ेदार बात लिखते हैं। सिकंदर ने वहाँ सामान्य से
बड़े हथियार, घोड़ों की ऊँची नाँदें और भारी लगामें छुड़वा दीं, ताकि आने वाली पीढ़ियों को लगे कि यहाँ कोई दैत्य जैसे लोग आए थे।
मतलब, दुनिया जीतने वाले को भी भारत से लौटते वक़्त अपनी बड़ाई का सबूत बनाकर छोड़ना पड़ा।

[ON SCREEN:
- 12 altar icons rise along the Beas.
- Oversized armour, a giant bit and a high manger appear beside a normal-sized soldier token for scale (CODE).
- TEAR to "Plutarch 62" and "Arrian 5.29".]

[SFX: stone set on stone, 12 times, fast; one heavy bronze clank.]

तो दूसरे सवाल का जवाब ये है। सिकंदर भारत से इसलिए नहीं लौटा कि उसका मन भर गया था। वो इसलिए लौटा, क्योंकि Porus के साथ एक
लड़ाई के बाद, और Ganga के पार खड़ी Nanda सेना के डर से, उसकी अपनी सेना ने आगे जाने से मना कर दिया।

[ON SCREEN: the second question medallion (the elephant) lifts to the centre. Under it, two cause cards appear on their
words: "Porus: Jhelum" and "Nanda: Ganga". A gold check lands.]

[SFX: the drum.]

---

## 12. जाते-जाते भी (17:19–17:53)

पर भारत से निकलना भी आसान नहीं था। सिंधु नदी के रास्ते लौटते हुए, Malli लोगों के एक क़िले पर हमले में, सिकंदर सबसे पहले
दीवार पर चढ़ता है और अंदर कूद जाता है। और एक भारतीय तीर उसका कवच चीरकर पसलियों में धँस जाता है। कई इतिहासकार मानते हैं कि
इस घाव से सिकंदर कभी पूरी तरह उबर नहीं पाया।

[ON SCREEN:
- A route down the Jhelum and Chenab into the Indus; the Malli fort pin.
- GPT-17: Alexander leaping from the wall, in 2.5D.
- An arrow-wound pin with a red pulse; a grey flicker.
- TEAR to "Plutarch 63".]

[SFX: arrows; one thud; the camp murmur.]

फिर Gedrosia का रेगिस्तान, जो आज Pakistan और Iran का दक्षिणी हिस्सा है। करीब 60 दिन का सफ़र, पानी और खाने की भारी कमी।
हज़ारों लोग और जानवर रास्ते में ही मर जाते हैं।

[ON SCREEN: a sand storm drifts over Gedrosia; day ticks to "60"; VEO-23; the gold column thins as it crosses.]

[SFX: wind and sand on everything.]

---

## 13. 32 साल (17:53–18:44)

323 ईसा पूर्व, Babylon। एक दावत के बाद सिकंदर को बुख़ार चढ़ता है, और हर दिन हालत और ख़राब होती जाती है। उसके पुराने सैनिक
ज़िद करते हैं, और एक-एक करके, चुपचाप, राजा के बिस्तर के पास से गुज़रते हैं। सिकंदर बोल नहीं पाता। बस सिर उठाकर देखता है।

[ON SCREEN:
- A white arrow to Babylon; the scrubber reaches `323 ई.पू.`
- DIVE into VEO-01 (night Babylon), then VEO-02 (the dark room, a single lamp).
- GPT-20: the veterans passing a bed in torchlight; the camera slides along the line.]

[SFX: a lamp guttering; feet on stone, one by one.]

और फिर, सिर्फ़ 32 साल की उम्र में, सिकंदर की मौत हो जाती है। मौत की असली वजह आज तक पक्की नहीं। ज़्यादातर इतिहासकार बीमारी
मानते हैं, जैसे typhoid या malaria।

[ON SCREEN: the whole map drains to grey; age card "32". Three cause icons: fever, mosquito, and a poison cup with "?",
which greys out.]

[SFX: a long hole.]

तो पहले सवाल का पूरा जवाब। सिकंदर की जीत के चार कारण थे। Philip की सेना। भागने वाला शहंशाह। क़िस्मत। और चौथा, ख़ुद सिकंदर,
जो हर लड़ाई में सबसे आगे रहता था। पर यही चौथा कारण उसकी सल्तनत को ले डूबा, क्योंकि सब कुछ एक आदमी पर टिका था। मरते वक़्त
जब उससे पूछा गया कि सल्तनत किसको, तो उसने कहा, सबसे ताक़तवर को।

[ON SCREEN:
- The four medallions in a row; a fourth (Alexander's face) docks with a "4" badge.
- On "ले डूबा", it cracks; the third question medallion (the crown) splits.
- "सबसे ताक़तवर को" types in white serif.
- TEAR to "Arrian 7.26".]

[SFX: a crack of stone; silence under the quote.]

---

## 14. सबसे ताक़तवर कौन निकला? (18:44–20:31)

उसके जनरल सल्तनत को आपस में बाँट लेते हैं, और करीब 40 साल तक एक-दूसरे से लड़ते रहते हैं। Egypt मिलता है Ptolemy को, जिसके
वंश की आख़िरी रानी होगी Cleopatra। और Asia का सबसे बड़ा हिस्सा मिलता है Seleucus को।

[ON SCREEN:
- Colour returns as the gold cracks into the Ptolemaic, Seleucid and Antigonid colours.
- Ptolemy's card, with a dotted dynasty line to a Cleopatra silhouette; Seleucus's card.]

[SFX: stone grinding as it splits; three settling hits.]

और अब कहानी फिर भारत लौटती है। Plutarch लिखते हैं कि जब सिकंदर Punjab में था, तब एक जवान ने उसे अपनी आँखों से देखा था।
उस time किसी ने नहीं सोचा था कि यही जवान आगे चलकर भारत का सबसे बड़ा साम्राज्य बनाएगा। नाम था, Chandragupta Maurya।

[ON SCREEN:
- The young Chandragupta (GPT-21 young) rises out of the Punjab plate at mid distance, watching a gold army column
  pass.
- His name box lands; age card "~20".
- TEAR to "Plutarch 62".]

[SFX: a passing army far off; one deep drum on the name.]

सिकंदर के जाने के कुछ ही साल बाद, Punjab से Greek छावनियाँ हटती जाती हैं। और Chanakya के साथ मिलकर Chandragupta, Magadha
के उसी Nanda साम्राज्य को ख़त्म करता है, जिसके डर से सिकंदर की सेना Beas पर रुक गई थी।

[ON SCREEN:
- The Greek garrison pins in Punjab pop off one by one.
- Chanakya's card (GPT-25), then Magadha.
- The Nanda elephant field from chapter 11 dissolves, and the Maurya colour floods from Pataliputra.
- A FLASH back to the Beas frame for 6 frames.]

फिर आता है 305 ईसा पूर्व। Seleucus, सिकंदर का वही जनरल, अपने मालिक का भारत वाला हिस्सा वापस लेने सिंधु पार करता है। पर
इस बार सामने Porus नहीं, Chandragupta Maurya था। और आख़िर में Seleucus को समझौता करना पड़ता है। Strabo के मुताबिक़
Seleucus, सिंधु के पश्चिम के बड़े इलाक़े, यानी आज के Kabul, Kandahar और Baluchistan तक की ज़मीन, Maurya साम्राज्य को दे
देता है। बदले में उसे मिलते हैं 500 हाथी।

[ON SCREEN:
- The scrubber reads `305 ई.पू.`; a versus card: Seleucus against Chandragupta.
- The Maurya border slides west across the Indus.
- Then/now labels land: `Paropamisadae → आज Kabul`, `Arachosia → आज Kandahar`, `Gedrosia → आज Baluchistan`.
- An elephant chip counts to "500".
- TEAR to "Strabo 15.2.9".]

[SFX: the march; a treaty seal stamped; elephants.]

सोचिए। जिस Hindu Kush तक सिकंदर की सल्तनत की सीमा थी, वो सीमा अब भारत के एक साम्राज्य की थी। और Seleucus का राजदूत
Megasthenes, Maurya राजधानी Pataliputra में रहकर लिखता है कि ये शहर करीब 14 km लंबा था, लकड़ी की दीवार में 570 बुर्ज और
64 दरवाज़े थे।

[ON SCREEN:
- The Maurya colour fills from Kandahar to Bengal under India's official outline.
- DIVE to Pataliputra (`आज Patna`); GPT-26, the wooden city wall in 2.5D.
- Chips: "14 km", "570 बुर्ज", "64 दरवाज़े".
- TEAR to "Megasthenes, in Arrian's Indica 10".]

[SFX: a busy city; a wooden gate.]

और यही 500 भारतीय हाथी, 301 ईसा पूर्व में Ipsus की लड़ाई में Seleucus की तरफ़ से उतरे, और सिकंदर के जनरलों की उस आपसी जंग
का फ़ैसला करने में बड़ी भूमिका निभाई। यानी सिकंदर की सल्तनत का एक बड़ा हिस्सा किसके पास जाएगा, ये फ़ैसला भारत के हाथियों ने
किया।

[ON SCREEN:
- The elephant tokens march west across the whole home map to Ipsus in one 3-second move; the scrubber reads
  `301 ई.पू.`
- MORPH into VEO-25 (elephants into a battle line).
- Back out: the Antigonid colour retreats from Asia.]

[SFX: a march that grows the whole way; one great charge.]

---

## Close (20:31–20:56)

तो अगली बार जब कोई कहे, जो जीता वही सिकंदर, तो याद रखिएगा। जिस सिकंदर को दुनिया की सबसे बड़ी सल्तनत नहीं रोक पाई, उसकी
सेना का हौसला भारत में टूटा। और उसके सबसे ताक़तवर जनरल को भारत के साथ समझौता करना पड़ा।

[ON SCREEN:
- The recap map: the frame 0 composition returns, with the gold stopped at the Beas and Porus's green and the Maurya
  colour beyond.
- Plutarch 62 sits as a lower third.]

आपके हिसाब से सिकंदर को असल में किसने रोका? Porus ने, Nanda सेना के डर ने, या उसकी अपनी थकी हुई सेना ने? comment में
लिखिए।

[ON SCREEN:
- Three answer chips: "Porus", "Nanda", "सेना".
- A slow pull-out; the scrubber fades last.
- End title in our serif over washed images of the video's own maps.]

[SFX: the river; one elephant far off; then the river alone to black.]

---

## New assets in v2 (on top of v1's list)

- GPT-23: the women of Massaga on the walls.
- GPT-24: Coenus in the rain.
- GPT-25: Chanakya.
- GPT-26: the wooden walls of Pataliputra.
- GPT-16a: Porus on his elephant, wounded and upright.
- GPT-21 young: Chandragupta at ~20.

v1 shots dropped in v2: Achilles' tomb, the Gordian knot, Siwa, the Sogdian Rock, the Susa weddings and Opis. Their
GPT and Veo numbers are freed.

## Sources to check before the VO

| Source | Claim |
|---|---|
| Plutarch, Alexander 6 | Bucephalus |
| Plutarch, Alexander 61 | Bucephalus dies after the battle |
| Plutarch, Alexander 62 | courage blunted; 20,000/2,000; the Nanda numbers; the oversized arms; the young Androcottus |
| Plutarch, Alexander 63 | the Malli arrow |
| Arrian 4.26 | the ankle wound at Massaga |
| Arrian 5.10–5.19 | the feints, the crossing, the island, the son, the line, Porus not fleeing, Ambhi and the spear, ~5 cubits, "like a king" |
| Arrian 5.27–5.29 | Coenus, the omens, the 12 altars |
| Arrian 7.26 | "to the strongest" |
| Curtius 8.13 | Porus's reply |
| Diodorus 17.14 | Thebes |
| Diodorus 17.84 | the women of Massaga |
| Diodorus 17.88 | trunks |
| Diodorus 17.94 | 70 days of rain |
| Strabo 15.2.9 | the land and the 500 elephants |
| Arrian, Indica 10 (Megasthenes) | Pataliputra's size, towers and gates |

The Royal Road's "~7 days" is a common modern estimate, so we say "करीब". Taxila as one of the oldest seats of learning
is said as tradition ("परंपरा"). The Malli wound's long-term effect is said as historians' opinion ("कई इतिहासकार
मानते हैं").
