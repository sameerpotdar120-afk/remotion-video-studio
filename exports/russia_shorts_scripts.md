# Russian Empire: 5 Shorts, VO scripts (/yt-script, 5 Dec 2026)

Five vertical Shorts (2:00–2:15) spun off the long video, built only from its assets (map, borders, GPT images, Veo
clips, SFX). Each stands on its own and ends on one CTA: watch the full video on YouTube (link it with the Short's
"related video"). No loop on this series (creator, 5 Dec).

- **Length:** the long video's VO runs at about 167 words a minute (measured from `scene_words.json`), so each script
  is about 340–370 words, which gives roughly 2:00–2:15. The counts are under each VO.
- **VO format:** the same as `public/russia/elevenlabs_script.txt`. Years are in English words ("eighteen oh one") and
  other numbers are in Hindi words. Paste each **VO** block into ElevenLabs as it is.
- **Hooks:** five per Short were written to `docs/HOOK_PLAYBOOK.md` and scored with `hookscore.py`. The checker rates
  every Hindi line WEAK and can't read Hindi number-words, so the scores below were taken with digits. The playbook
  treats it as a rough check only. The top two are shown; the first is already in the VO.
- **ON SCREEN:** one line per VO paragraph, P1, P2, … in order.

---

## Short 1: 1801, Russia's march on India

**Hooks**
1. `भारत पर हमले के लिए Russia ने 22,000 Cossacks भेजे थे।`: 33/100. The known thing (भारत) first, the twist by
   about 2.5 s, one claim. Formula: The Statistic.
2. `भारत पर Russia का हमला, जो एक क़त्ल की वजह से रुक गया।`: 26/100. It opens a question that the story answers.

**VO**
```
भारत पर हमले के लिए Russia ने बाईस हज़ार Cossacks भेजे थे। और ये हमला रुका, एक महल में, एक रात के क़त्ल से।

eighteen oh one. Russia का Emperor है Paul, Catherine the Great का बेटा। और उसका सबसे बड़ा दुश्मन है Britain।

Paul जानता है, Britain की असली दौलत कहाँ से आती है। भारत से। उस वक़्त भारत के बड़े हिस्से पर British East India Company का राज था।

तो Paul, France के Napoleon से हाथ मिलाता है। दोनों का दुश्मन एक, और नज़र भी एक: भारत।

जनवरी में हुक्म जाता है, Don नदी के Cossacks के पास। भारत की तरफ़ कूच करो। रास्ते में Khiva और Bukhara, फिर सीधे Indus नदी।

कहा जाता है, Paul ने अपने commander को लिखा था: मेरे नक्शे बस Khiva तक जाते हैं। आगे का रास्ता तुम ख़ुद ढूँढो।

सोचो। सर्दियों की steppe। आगे हज़ारों किलोमीटर रेगिस्तान। फिर Hindu Kush के पहाड़। और उनके पार, भारत।

फिर भी करीब बाईस हज़ार घुड़सवार निकल पड़ते हैं। बर्फ़, कीचड़, जमी हुई नदियाँ। हफ़्तों तक, भारत की तरफ़।

पर St. Petersburg में, Paul के अपने ही लोग उससे तंग आ चुके थे। Officers, दरबार के लोग।

तेईस मार्च की रात। कुछ officers उसके नए महल में घुसते हैं। Paul से गद्दी छोड़ने को कहा जाता है। वो मना करता है। और उसी रात, Paul मारा जाता है।

कई लोगों को शक था कि इसके पीछे Britain का पैसा था। पर इसका पक्का सबूत कभी नहीं मिला।

नया Emperor बनता है Paul का बेटा, Alexander। और गद्दी पर बैठते ही उसके पहले कामों में से एक: Cossacks को वापस बुलाओ।

एक दूत steppe में घोड़ा दौड़ाकर Cossacks तक पहुँचता है। बाईस हज़ार घोड़े वहीं से मुड़ जाते हैं। भारत पर हमला, कभी हुआ ही नहीं।

अगर Paul ज़िंदा रहता, तो क्या होता? शायद Cossacks रेगिस्तान और पहाड़ों में ही ख़त्म हो जाते। कोई नहीं जानता।

पर इसके बाद करीब सौ साल तक, London को एक ही डर सताता रहा: Russia का अगला निशाना भारत है। इसी डर से शुरू हुई The Great Game।

Russia भारत के दरवाज़े तक कैसे पहुँचा, और फिर तीन सौ साल का ये Empire सिर्फ़ आठ दिन में कैसे गिरा, पूरी कहानी YouTube पर हमारी Russian Empire वाली video में है। link इसी video पर है, जाकर पूरी देखो।
```

**ON SCREEN**
- P1: frame 0 is the Cossack rider in snow (`cossacks_live`), already moving. On "भारत" the map snaps in and India
  lights saffron. "22,000" stamps in. On "क़त्ल" a cracked crown flashes.
- P2: "1801". Paul I's medallion rises out of St Petersburg. Britain lights up with a red X between them.
- P3: a gold line runs from India to London. The Company's pink fills inside India's official boundary
  ("कंपनी का राज").
- P4: Napoleon's portrait card. A handshake line from Paris to St Petersburg, then both arrows turn to India.
- P5: the Don lights up. The PLAN route draws in gold through Khiva and Bukhara toward the Indus, with name tags.
- P6: an old-paper map that ends at Khiva, with the rest blank and a "?" beyond it.
- P7: the camera flies the route: steppe, desert, Hindu Kush in relief, then India.
- P8: `cossacks_column` with snow on top and the "≈ 22,000" counter. The rider icons crawl south.
- P9: back to St Petersburg at night, with the medallion ringed by officer silhouettes.
- P10: "23 मार्च 1801". The palace tag, then Paul's medallion cracks.
- P11: a "?" medallion over London, captioned "शक, सबूत नहीं".
- P12: Alexander I's portrait card rises (AI illustration).
- P13: the courier icon races down the route. The rider column halts and turns back. A red X lands on the arrow to
  India.
- P14: the route fades into the desert and mountains. A "?" sits on India.
- P15: the map pulls out to the whole of Asia, with the red empire edging south. "THE GREAT GAME" appears as kinetic
  type.
- P16 (CTA): the long video's thumbnail card rises out of the map, with "पूरी video YouTube पर" and an arrow to the related-video link. Hold to the end on a final hit. No loop.

Runtime: 377 words, about 2:15 at the long video's pace (167 words a minute; at 150 it would be 2:31).

---

## Short 2: 1812, the night Moscow burned

**Hooks**
1. `Moscow, जिस रात Napoleon उसमें घुसा, उसी रात जलने लगा।`: 26/100. The known thing first (Moscow, Napoleon), the
   twist on "जलने".
2. `तुम Napoleon होते, तो जलते Moscow में रुकते या लौटते?`: 29/100, the top score. It's a "तुम" question, but the
   playbook prefers the plain picture of the fire for frame 0.

**VO**
```
Moscow, जिस रात Napoleon उसमें घुसा, उसी रात जलने लगा। और इसी आग में, Napoleon की सबसे बड़ी हार छिपी थी।

eighteen twelve की गर्मियाँ। Napoleon, जिससे पूरा Europe काँपता था, Russia पर चढ़ाई करता है। साढ़े चार लाख से ज़्यादा सैनिक, Europe के कई देशों से।

Russian सेना उसकी लगभग आधी। तो Russians लड़ते नहीं, पीछे हटते जाते हैं। पीछे छोड़ते हैं जले हुए खेत और ख़ाली गाँव।

Napoleon को चाहिए एक बड़ी लड़ाई, जो एक दिन में सब तय कर दे। मिलता है एक अंतहीन रास्ता।

आख़िर Moscow से थोड़ा पहले, Borodino गाँव। एक ही दिन में दोनों तरफ़ के दसियों हज़ार लोग मारे जाते हैं। जीता कौन, इस पर आज तक बहस है।

फिर Russian commander, Kutuzov, वो फ़ैसला करता है जिसकी किसी को उम्मीद नहीं थी। Moscow छोड़ दो। सेना बचाओ।

उसकी सोच साफ़ थी: Moscow गया, तो Russia नहीं गया। पर सेना गई, तो Russia गया।

चौदह सितंबर। Napoleon, Moscow के बाहर इंतज़ार करता है कि शहर के बड़े लोग आएँगे, शहर की चाबियाँ लेकर। कोई नहीं आता।

वो अंदर जाता है। शहर लगभग ख़ाली है। ज़्यादातर लोग पहले ही जा चुके हैं।

और उसी रात, आग। हवा तेज़ थी, घर ज़्यादातर लकड़ी के। कई दिनों तक Moscow जलता रहा, और शहर का बड़ा हिस्सा राख हो गया।

आग किसने लगाई? Russians ने ख़ुद, ताकि दुश्मन को कुछ न मिले? या लूटने वाले सैनिकों ने? इस पर आज तक बहस है।

Napoleon, Kremlin में बैठकर Tsar Alexander को सुलह के लिए संदेश भेजता है। जवाब कभी नहीं आता।

एक महीने से ज़्यादा इंतज़ार। फिर अक्टूबर में, Napoleon लौटने का हुक्म देता है।

और अब Russia का असली हथियार। खाना नहीं। पीछे Cossacks। और फिर, Russia की सर्दी।

साढ़े चार लाख से ज़्यादा जो आए थे, उनमें से सरहद तक लौटा, बस एक छोटा सा हिस्सा।

Moscow जीतकर भी, Napoleon हार चुका था। और दो साल बाद, Russian सैनिक Paris की सड़कों पर थे।

ये Russia की सबसे बड़ी जीतों में से एक थी। पर सौ साल बाद, यही Russia सिर्फ़ आठ दिन में गिर गया। वो पूरी कहानी YouTube पर हमारी Russian Empire वाली video में है। link इसी video पर है, जाकर पूरी देखो।
```

**ON SCREEN**
- P1: frame 0 is Moscow burning at night (`moscow_fire`), mid push-in. Napoleon's portrait card rises on "Napoleon".
  On "जलने" the flames flare and the map's Moscow tag turns orange.
- P2: "1812". The French empire in violet across Europe. `french_column` crosses the Neman. "450,000+" over the small
  flags.
- P3: red icons "≈ 200,000" slide east. Village tags go dark one by one.
- P4: a long dashed line crawls east and the violet arrow thins.
- P5: the satellite view at Borodino. Red and violet lines face off, then a "?" medallion.
- P6: Kutuzov's portrait card. The red arrow swings south of Moscow.
- P7: kinetic type, the two halves of the line, word by word on the map.
- P8: "14 सितंबर". The camera waits on the hill west of Moscow. A key icon hangs, then fades.
- P9: the Moscow tag. Population icons drain out of the city.
- P10: `moscow_morph` / `moscow_fire`. Flame icons spread over the city outline, which greys to ash.
- P11: two medallions with a "?" between them: "Russians" and "लुटेरे".
- P12: a Kremlin tag. A letter icon flies to St Petersburg and gets no reply (the dashed line fades out).
- P13: a day counter ticks past 30. The violet arrow turns west.
- P14: the retreat in snow (the long video's retreat shot). Cossack icons harass the column. The frost overlay comes in.
- P15: the violet column shrinks icon by icon to a thin line at the Neman.
- P16: a red arrow runs across Europe to Paris, "1814". Alexander I's "in Paris" card.
- P17 (CTA): the 1914 empire dims ("8 दिन"), then the long video's thumbnail card, "पूरी video YouTube पर" and an arrow to the related-video link. Hold to the end. No loop.

Runtime: 360 words, about 2:09 at the long video's pace (167 words a minute; at 150 it would be 2:24).

---

## Short 3: 38 ships, 3 arrive (Tsushima)

**Hooks**
1. `38 जहाज़ निकले, आधी दुनिया घूमे, पहुँचे सिर्फ़ 3।`: 33/100. Three beats in eight words, with the twist ("सिर्फ़
   3") inside 2.5 s.
2. `Russia की navy, Japan से लड़ने जाते हुए, British मछुआरों पर गोले दाग बैठी।`: 28/100. The strangest fact in the
   story; it's used as the body's first escalation instead.

**VO**
```
अड़तीस जहाज़ निकले, आधी दुनिया घूमे, पहुँचे सिर्फ़ तीन। ये Russia की navy थी, और इसे हराया Japan ने।

nineteen oh four। Russia और Japan में जंग छिड़ चुकी है। Japan ने Port Arthur में, Russia के Pacific बेड़े को घेर रखा है।

Tsar Nicholas the Second फ़ैसला करता है: Baltic Sea से एक और बेड़ा भेजो। दुनिया के दूसरे छोर से।

रास्ता? Europe के किनारे-किनारे, फिर ज़्यादातर जहाज़ Africa का पूरा चक्कर लगाकर, Indian Ocean पार, Japan तक। सात महीने से ज़्यादा का सफ़र।

और शुरुआत ही अजीब हुई। North Sea में, रात के अँधेरे में, Russian officers को लगा, सामने Japanese torpedo boats हैं। गोले चल गए।

वो थीं British मछुआरों की नावें। मछुआरे मारे गए। Britain ग़ुस्से से भर गया, और बात जंग तक पहुँचते-पहुँचते बची।

Britain और Japan दोस्त थे। तो British बंदरगाह इस बेड़े के लिए बंद। कोयला मिलता है German जहाज़ों से, बीच समुंदर में, गर्मी में, हाथों से भरकर।

महीनों बाद, Africa के पास, एक ख़बर आती है। Port Arthur गिर चुका है। जिस बेड़े को बचाने निकले थे, वो ख़त्म हो चुका है।

फिर भी हुक्म आता है: आगे बढ़ो। नई मंज़िल, Vladivostok।

मई nineteen oh five। Korea और Japan के बीच का समुंदर। Tsushima। वहाँ Japanese Admiral Togo इंतज़ार कर रहा है।

दो दिन की लड़ाई। Russian बेड़ा तबाह। अड़तीस में से Vladivostok पहुँचे, सिर्फ़ तीन। Japan ने खोईं बस तीन छोटी torpedo boats।

आधुनिक ज़माने में पहली बार, एक एशियाई देश ने एक European ताक़त को इस तरह हराया था। ख़बर पूरी दुनिया में फैली।

भारत में भी। एक पंद्रह साल का लड़का, जवाहरलाल नेहरू, बाद में लिखता है कि Japan की इन जीतों ने उसमें जोश भर दिया था।

और Russia में? उसी साल देश भर में हड़तालें, और क्रांति। Tsar को झुकना पड़ा, और एक चुनी हुई संसद, Duma, का वादा करना पड़ा।

तीन सौ साल पुराने Romanov राज के गिरने की शुरुआत, यहीं से मानी जाती है। आख़िरी झटका आया बारह साल बाद।

वो आख़िरी झटका, और Russia के तीन सौ साल का पूरा सफ़र, YouTube पर हमारी Russian Empire वाली video में है। link इसी video पर है, जाकर पूरी देखो।
```

**ON SCREEN**
- P1: frame 0 is the world inset with 38 ship icons already sailing the dotted route. On "तीन" 35 icons flip to red X
  and 3 stay. On "Japan" Japan's colour fills and its flag waves.
- P2: "1904". Port Arthur tag with an anchor. Japanese ship icons ring the harbour.
- P3: Nicholas II's portrait card rises from St Petersburg. The Baltic lights up.
- P4: the route draws round Europe and Africa (the long video's world inset). A day counter rolls past 200.
- P5: the North Sea at night. Searchlight beams, then gun flashes on the icons.
- P6: small boat icons. A Union Jack medallion with a red "!".
- P7: British port tags get a lock icon. Collier icons come alongside. A coal-sack medallion.
- P8: Madagascar tag. A telegram card: "Port Arthur गिरा". The anchor gets a red X.
- P9: the route bends north-east toward the Vladivostok tag.
- P10: "मई 1905". Zoom to Tsushima between Korea and Japan. Japanese ship icons wait in a line.
- P11: Veo: a burning battleship (the long video's Tsushima shot). The 38 → 3 icon payoff, then "Japan: 3 torpedo
  boats".
- P12: the world map. Japan's flag, with ripple rings spreading out.
- P13: the rings reach India in saffron (official boundary). A name box, "जवाहरलाल नेहरू, 15 साल", text only with
  no portrait.
- P14: the empire flickers. Factory icons go dark. A Duma building icon rises.
- P15: "1613 – 1917". The crown medallion gets a crack, and "+12 साल" appears.
- P16 (CTA): the long video's thumbnail card, "पूरी video YouTube पर" and an arrow to the related-video link. Hold to the end. No loop.

Runtime: 355 words, about 2:08 at the long video's pace (167 words a minute; at 150 it would be 2:22).

---

## Short 4: 1917, eight days

**Hooks**
1. `300 साल का राजवंश, सिर्फ़ 8 दिन में ख़त्म।`: 33/100. It opens on the size of the thing, with the twist ("8 दिन")
   inside 2 s.
2. `औरतें रोटी माँगने निकलीं, 8 दिन बाद Russia में कोई Tsar नहीं था।`: 32/100. A human picture first; it's used as
   the body's first beat.

**VO**
```
तीन सौ साल का राजवंश, सिर्फ़ आठ दिन में ख़त्म। और शुरुआत हुई, रोटी की एक लाइन से।

nineteen seventeen। Russia, पहले विश्व युद्ध में। मोर्चे पर लाखों लोग मारे जा चुके हैं। और Tsar Nicholas the Second ख़ुद सेना का commander बनकर, राजधानी से दूर, मोर्चे के headquarters में बैठा है।

देश में अनाज है, पर शहरों तक नहीं पहुँचता। पैसे की क़ीमत गिर चुकी है। राजधानी Petrograd में, रोटी की लाइनें घंटों लंबी।

दिन एक। आठ मार्च। राजधानी की औरतें रोटी माँगने सड़कों पर उतरती हैं।

दिन दो। सड़कों पर करीब दो लाख लोग।

दिन तीन। राजधानी की लगभग सारी फ़ैक्ट्रियाँ बंद।

दिन चार। मोर्चे से Tsar का हुक्म आता है: भीड़ को ताक़त से हटाओ। सड़कों पर गोलियाँ चलती हैं।

दिन पाँच। बारह मार्च। और यहीं सब पलट जाता है। जिन सैनिकों को भीड़ पर गोली चलानी थी, वो भीड़ के साथ मिल जाते हैं। Duma के सदस्य अपनी committee बनाकर राजधानी की सत्ता ले लेते हैं।

दिन छह और सात। Tsar, train से राजधानी लौटने निकलता है। पर आगे के stations पर विद्रोहियों का कब्ज़ा है। Train को मोड़ना पड़ता है, Pskov की तरफ़।

दिन आठ। पंद्रह मार्च। Pskov में खड़ी उसी train के डिब्बे में, Tsar के अपने generals उससे कहते हैं: गद्दी छोड़ दो।

और Nicholas, अपनी और अपने बेटे की तरफ़ से, गद्दी छोड़ देता है, अपने भाई Michael के हक़ में।

अगले दिन, Michael ताज लेने से मना कर देता है।

बस। sixteen thirteen से चला आ रहा Romanov राज, ख़त्म। कोई बड़ी लड़ाई नहीं। कोई दुश्मन फ़ौज नहीं। बस एक रुकी हुई train का डिब्बा।

Russia में इसे February Revolution कहते हैं। क्योंकि उनके पुराने calendar में, तब फ़रवरी ही चल रही थी।

जिस Empire ने Napoleon को हराया था, जो दुनिया के छठे हिस्से पर फैला था, वो आठ दिन में गिरा। पर क्यों? historians आज भी बहस करते हैं।

हमने तीनों बड़ी वजहें, उनके सबूतों के साथ, YouTube पर हमारी Russian Empire वाली video में रखी हैं। link इसी video पर है, जाकर पूरी देखो।
```

**ON SCREEN**
- P1: frame 0 is the 1914 empire in full red with Nicholas II's card, and the crown already cracking. A day counter
  "8" slams in. On "रोटी" a bread medallion flips in.
- P2: "1917". Front-line trenches in snow (the long video's WWI shot). Nicholas II's avatar moves to Mogilev HQ.
- P3: wheat icons pile up in villages. A dashed route to the cities breaks. The GPT bread-line image pops up out of
  Petrograd.
- P4: the satellite view of Petrograd. Day counter "1". The women-in-a-bread-line image.
- P5: day "2". Veo: the crowd on a snowy avenue. "≈ 2,00,000".
- P6: day "3". Factory icons go dark one by one.
- P7: day "4". A dashed order line from Mogilev to Petrograd. Gunfire SFX and a flash.
- P8: day "5", "12 मार्च". Soldier icons turn from facing the crowd to joining it. A red flag icon. The Duma icon
  lights up.
- P9: days "6–7". The train icon on the dashed track gets blocked, then is diverted to Pskov.
- P10: day "8", "15 मार्च". Pskov tag. The abdication-document card (public domain).
- P11: the crown moves from Nicholas's card to Michael's.
- P12: the crown medallion gets the crossed-out stamp.
- P13: "1613 – 1917". The empire dims to dull red. A small train-car silhouette.
- P14: a calendar card: "8–15 मार्च" with "23 फ़र. – 2 मार्च (पुराना calendar)" under it.
- P15: Napoleon's card flashes, then the 1/6 pie, then a "?" medallion.
- P16 (CTA): three numbered cards (1, 2, 3) like the long video's ending, then its thumbnail card, "पूरी video YouTube पर" and an arrow to the related-video link. Hold to the end. No loop.

Runtime: 336 words, about 2:01 at the long video's pace (167 words a minute; at 150 it would be 2:14).

---

## Short 5: why India borders Afghanistan (the Great Game and Wakhan)

**Hooks**
1. `भारत के नक्शे में Afghanistan से जो सरहद है, वो Russia से बचने के लिए बनी थी।`: 27/100. The known thing (भारत का
   नक्शा) first, the twist on "Russia", one claim.
2. `भारत की Afghanistan से सरहद, Russia की वजह से है।`: 27/100. It's shorter, but "की वजह से" overstates it (the line
   came from a Russia–Britain deal), so the first one is in the VO.

**VO**
```
भारत के नक्शे में Afghanistan से जो सरहद है, वो Russia से बचने के लिए बनी थी।

ये देखो। Afghanistan की ये पतली सी पट्टी, जो पूरब की तरफ़ उँगली की तरह निकली है। इसका नाम है Wakhan।

इसके उत्तर में आज Tajikistan है। पूरब में China। और दक्षिण में, भारत के official नक्शे के हिसाब से, भारत का Gilgit-Baltistan।

ये पट्टी अपने आप नहीं बनी। इसे बनाया गया था, जानबूझकर, दो साम्राज्यों ने, ताकि वो कभी एक-दूसरे को छू न सकें।

उन्नीसवीं सदी। Russian Empire, Asia में दक्षिण की तरफ़ बढ़ रहा है। Tashkent, Samarkand, Bukhara, Khiva। एक-एक करके, सब Russia के कब्ज़े या असर में।

और दक्षिण में भारत, जिस पर तब Britain का राज था। London में एक ही डर: Russia का अगला निशाना, भारत।

ये डर बेवजह नहीं था। eighteen oh one में Russia के Emperor Paul ने, सच में, बाईस हज़ार Cossacks भारत की तरफ़ भेजे थे।

तो शुरू होती है एक लंबी होड़, जिसे कहा गया The Great Game। जासूस, नक्शे बनाने वाले, भेस बदलकर पहाड़ों में घूमते officers।

इसमें भारत के लोग भी थे। जैसे Kumaon के Nain Singh Rawat, जो साधु के भेस में Tibet तक गए, और सौ मनकों वाली माला पर अपने क़दम गिनकर, नक्शे बनाते रहे।

eighteen eighty-five। Afghanistan की सरहद पर, Panjdeh में, Russian सेना Afghan सैनिकों को हराकर इलाक़ा ले लेती है। Britain जंग की तैयारी तक पहुँच जाता है।

जंग टल जाती है। और आख़िर, eighteen ninety-five में, Pamir के पहाड़ों में दोनों साम्राज्य एक समझौता करते हैं।

Russia इस नदी के उत्तर में रहेगा। Britain दक्षिण में। और बीच की ये पतली सी ज़मीन, Afghanistan को दे दी जाती है। कहीं-कहीं ये बस पंद्रह किलोमीटर के आसपास चौड़ी है।

एक बफ़र। ताकि Russian Empire और British India की सरहदें, कहीं न छुएँ।

फिर दोनों साम्राज्य ख़त्म हो गए। Russian Empire nineteen seventeen में गिरा। British Raj nineteen forty-seven में गया।

पर ये पट्टी आज भी वहीं है। और भारत के official नक्शे में, यही भारत और Afghanistan की सरहद है।

Russia भारत के इतने पास कैसे पहुँचा, और फिर ये Empire सिर्फ़ आठ दिन में कैसे गिरा, पूरी कहानी YouTube पर हमारी Russian Empire वाली video में है। link इसी video पर है, जाकर पूरी देखो।
```

**ON SCREEN**
- P1: frame 0 is today's India in its official boundary, saffron, mid push toward the north-west. On "Afghanistan"
  Afghan green fills and the Wakhan contact line glows white. On "Russia" the red empire edge slides down from the
  top.
- P2: the camera dives to the Wakhan strip in relief and it wipes in green. Name tag "वाख़ान".
- P3: three tags pop one by one: Tajikistan, China, then भारत (Gilgit-Baltistan inside India's official boundary).
- P4: red from the north and pink from the south meet the strip and stop a finger's width apart.
- P5: "1800s". The Khiva, Bukhara and Kokand fills absorb into red one by one. GPT image: the Samarkand market pops up.
- P6: British India in pink inside India's official boundary. A dashed "?" arrow from the red edge toward India.
- P7: callback to Short 1: the 1801 gold route flashes with the Cossack rider (`cossacks_close`), "22,000".
- P8: two avatars (a Russian officer and a British officer) face each other across Afghanistan. "THE GREAT GAME"
  appears as kinetic type.
- P9: a name box, "नैन सिंह रावत · KUMAON", text only. A 100-bead mala icon with a step counter ticking. A dotted route
  into Tibet.
- P10: "1885". Panjdeh tag at the Afghan border. Red takes it. A Union Jack medallion with a red "!".
- P11: "1895". The Pamirs in a tilted tabletop shot, with mountains rising.
- P12: the Panj river glows. Red holds north, pink south. The strip draws in Afghan green between them, with a
  "≈ 15 km" caliper at the narrowest point.
- P13: "BUFFER" kinetic type sits across the strip.
- P14: "1917": the red empire dims. "1947": the pink fades.
- P15: today's map. India's official boundary, with the Wakhan contact line glowing.
- P16 (CTA): the empire's red edge stops at the Wakhan, then the long video's thumbnail card, "पूरी video YouTube पर" and an arrow to the related-video link. Hold to the end. No loop.

Runtime: 371 words, about 2:13 at the long video's pace (167 words a minute; at 150 it would be 2:28).

---

## Fact notes (5 Dec 2026)

From the long video's checked notes (1 Dec), plus new lines to check before recording (marked **check**):

- **1801:**
  - About 22,000 Don Cossacks were ordered toward India in January 1801 and recalled after Paul I was killed on
    23 March 1801. The commander is disputed, so no name is used.
  - **check:** the route via Khiva and Bukhara to the Indus (Hopkirk, *The Great Game*).
  - **check:** Paul's "my maps only go as far as Khiva" line is widely quoted from his letter to Orlov. It's written
    as "कहा जाता है".
  - British money behind the murder: a suspicion that was never proved, and it's said that way.
- **1812:**
  - 450,000+ crossed the Neman, and Russian forces were about half that. Borodino's winner is disputed.
  - Kutuzov chose to leave Moscow at the Fili council. The "Moscow गया तो Russia नहीं गया" line paraphrases his
    widely quoted words.
  - Napoleon entered on 14 September 1812 and waited in vain for a deputation. Fires broke out that night and burned
    for days.
  - Who set the fires is disputed. Napoleon's peace offers went unanswered. He left Moscow in October.
  - Russian troops entered Paris in 1814.
- **Tsushima:**
  - The Second Pacific Squadron left the Baltic in October 1904.
  - The Dogger Bank incident (21–22 Oct 1904): British trawlers fired on, fishermen killed, a war scare.
  - Most of the heavy ships went round Africa and smaller ones went through Suez, so the VO says "ज़्यादातर जहाज़".
  - British ports were closed to the fleet (Anglo-Japanese alliance), and coal came from German colliers.
  - Port Arthur fell in January 1905; the news reached the fleet off Madagascar.
  - Tsushima was fought on 27–28 May 1905. 38 Russian ships, 3 reached Vladivostok.
  - **check:** Japan lost three torpedo boats.
  - **check:** Nehru's line, from *An Autobiography* (Japanese victories "stirred up my enthusiasm").
- **1917:**
  - Day by day as in the long video (8–15 March new style; Michael refused on 16 March).
  - The abdication was signed in the train car at Pskov.
  - The ×4 price rise is still unconfirmed, so this script says "पैसे की क़ीमत गिर चुकी है" instead.
- **Wakhan:**
  - The Pamir Boundary Commission of 1895 set the Panj as the line and gave the Wakhan to Afghanistan as a buffer.
  - Panjdeh, March 1885, was a war scare.
  - Nain Singh Rawat (Kumaon) surveyed for the British disguised as a pilgrim, counting steps on a 100-bead rosary.
  - **check:** the narrowest width is given as about 13–16 km depending on the source, so the VO says "पंद्रह किलोमीटर
    के आसपास".
  - India's official map shows a border with Afghanistan along the Wakhan.
