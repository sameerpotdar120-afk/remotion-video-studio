# Russian Empire: upload kit (long-form, 5 Dec 2026)

**File:** the creator's joined file of the 86 scene renders, 3840×2160, 30 fps, 29:00.7, VO + SFX only (no music),
Hindi on-screen text burned in.
**Thumbnails for A/B testing** (bright daylight colour, built from what the Hindi history outliers share; each has a
`_4k.jpg` copy, 3840×2160; upload the 1280×720 ones, all under 2 MB). Built in code from the video's own map and
images: `src/russia/cover.tsx` (`RUThumbA/B/C`).
- `russia_ab_a.jpg`: "रूस" with the flag, "1613–1917", Nicholas II, the 1914 empire in red, Moscow burning.
- `russia_ab_b.jpg`: the 1914 empire filling the frame in red, India in saffron, "रूस इतना बड़ा कैसे बना?" in a yellow band.
- `russia_ab_c.jpg`: the Cossack, the 1801 route ending on India, "1801 · निशाना?"
The first set (`russia_thumb1/2/3.jpg`, dark documentary look) stays in `exports/` as spares.

## Title (YouTube): 3 for A/B testing

Each title goes with its own thumbnail, and no pair repeats a word:
```
A  Russian Empire: 300 साल की पूरी कहानी, 29 मिनट में
B  दुनिया की 1/6 ज़मीन पर एक राजा | Russian Empire in Hindi
C  Russia ने भारत पर 22,000 Cossacks भेजे थे | Russian Empire
```
title.py: A 98/100, 50 characters; B 98/100, 56 characters; C 98/100, 58 characters. If your Studio's "Test & compare"
only tests thumbnails, keep title A (it doesn't repeat any of the three thumbnails) and test all three thumbnails
under it. The checker can't read Devanagari for repeats, so the pairs were compared by hand.

Why this set (yt-viral, 5 Dec: last 40 uploads of 18 history channels, each video against its channel's median):
the Hindi "whole history of Russia" videos were the biggest outliers (Honestly Speaking 875×, PAGES OF PAST 667×,
Spirit Of Sense 503×, Shivram World Decode 181×). Their thumbnails share bright colour, the country's name as one huge
Hindi word with its flag and a year span, or the country alone in solid red with a Hindi question. A follows the
first look, B the second, C keeps our own India hook. The multiples are inflated (old hits on channels whose recent
uploads get few views), but four channels topping out on the same topic is a real signal.

## Description

```
Russia ने 1801 में भारत पर हमले के लिए क़रीब 22,000 Cossacks भेजे थे। ये Russian Empire (रूस का इतिहास) की पूरी कहानी है, Hindi में, नक़्शे पर: एक ख़ाली गद्दी से शुरू होकर दुनिया के छठे हिस्से तक फैला Romanov राज, और फिर 1917 में सिर्फ़ 8 दिन में ख़त्म।
Peter the Great और समुंदर की तलाश, Catherine the Great और Black Sea, Napoleon और जलता हुआ Moscow, Crimean War, 1861 में Serfdom का अंत, Central Asia और भारत की सरहद तक The Great Game, Trans-Siberian Railway, Tsushima में 38 में से सिर्फ़ 3 जहाज़, 1905, पहला विश्वयुद्ध, और February Revolution। आख़िर में तीन सवालों के जवाब: Russia इतना बड़ा कैसे बना, इतने साल जीतता क्यों रहा, और 8 दिन में गिरा क्यों।

0:00 22,000 Cossacks, Napoleon, 38 जहाज़, 8 दिन
1:05 ख़ाली गद्दी (1598–1613)
2:23 समुंदर नहीं
4:36 Peter the Great
9:13 Catherine the Great
12:15 भारत की तरफ़ Cossacks, और Napoleon
15:45 Crimean War और 1861
18:40 दक्षिण, पूरब और भारत की सरहद
20:33 चोटी पर, फिर Japan
23:45 8 दिन (1917)
27:12 तीन सवालों के जवाब

History पसंद करने वाले किसी दोस्त को ये भेजो 🇮🇳

#RussianEmpire #HistoryInHindi #Russia

---
AI illustrations (Romanov tsars, Peter the Great, Catherine the Great, Napoleon, Nicholas II, period scenes, props) and AI video clips, both labelled on screen · Maps: Sentinel-2 cloudless 2024 by EOX IT Services GmbH (s2maps.eu), contains modified Copernicus Sentinel data 2024, CC BY 4.0 · Terrain: AWS Terrain Tiles (SRTM, open data) · Rivers and borders: Natural Earth (India's official boundary); historical borders are simplified illustrations · Fonts: Google Fonts (OFL) · Voice: AI · No music · SFX: Sonniss GDC Game Audio Bundles (royalty-free): 344 Audio, Pole Position Production, G4F SFX, Gladestock Studios, UberDuo, Soundrangers, InspectorJ, Coll Anderson, SoundBits, PMSFX, Joshua Reinhardt, Mechanical Wave, Matt Script, Justsoundeffects, Gregor Quendel, CB Sound Design, SoundMorph, Airborne Sound, LukasTvrdon, The Soundcatcher, Systematic Sound, The Sound Pack Tree, Effectsworks, Conor Bradley, Wav Junction, Invisible, Robert Cordova, Eiravaein Works, FLYSOUND, Tone Glow Libraries, Shapingwaves
Sources: widely published histories of Russia and the Romanov dynasty (1613–1917); the 1801 Indian March of the Don Cossacks under Paul I; the 1895 Pamir boundary settlement between Russia and Britain. Numbers marked "करीब" or "*अनुमान" on screen are estimates.
```

Chapter times are the scene start times in `public/russia/scene_words.json`. They assume the joined file starts with
scene 1 at 0:00 with nothing added between scenes; if anything was added at the front, shift every time by that amount.
YouTube needs 0:00 first, at least 3 chapters, each at least 10 s: all pass.

## Tags

```
russian empire, russian empire in hindi, रूस का इतिहास, russia history in hindi, romanov dynasty, peter the great, catherine the great, napoleon moscow 1812, russia india 1801 cossacks, great game, crimean war, tsushima 1905, russian revolution 1917, february revolution, nicholas ii, null dynasty
```

## Hashtags

YouTube (the first three show above the title): `#RussianEmpire #HistoryInHindi #Russia`
Instagram: `#RussianEmpire #Russia #Romanov #Napoleon #PeterTheGreat #HistoryInHindi #MapFacts #HindiFacts #NullDynasty`

## Pinned comment

```
तुम्हारे हिसाब से Russian Empire के गिरने की सबसे बड़ी वजह कौन सी थी?
1: पीछे छूटा   2: सारी ताक़त एक आदमी के हाथ में   3: अंदर से जुड़ा नहीं था
सिर्फ़ नंबर लिखो 👇
```

## Instagram caption

For a teaser Reel cut from the video (the full 29 minutes won't go up as a Reel):
```
Russia ने भारत पर 22,000 Cossacks भेजे थे 😳
1801 में Paul I ने Don Cossacks को भारत की तरफ़ भेजा। फिर 300 साल का Romanov राज 1917 में सिर्फ़ 8 दिन में ख़त्म। पूरी कहानी YouTube पर, link bio में।
History पसंद करने वाले दोस्त को भेजो 🇮🇳
#RussianEmpire #Russia #Romanov #Napoleon #PeterTheGreat #HistoryInHindi #MapFacts #HindiFacts #NullDynasty
```
Turn on Instagram's "AI info" label.

## Settings

- YouTube "Altered or synthetic content": **Yes** (AI voice, AI illustrations of real people, AI video).
- Made for kids: No. Category: Education. Language: Hindi.
- Thumbnails: upload `russia_ab_a.jpg`, `russia_ab_b.jpg` and `russia_ab_c.jpg` in "Test & compare" (with titles A, B, C
  if title testing is offered).
- End screen: the last 10 s (from 28:50) is the "1, 2 या 3?" comment ask. Put the end-screen cards on the right half so
  they don't cover the three cards in the middle.
- Captions: upload Hindi subtitles if made; the auto-captions mishear the Russian names.
- Keep the EOX credit in the description: the licence requires it.
- Voice line: the script was written for ElevenLabs (`public/russia/elevenlabs_script.txt`), so the credit says
  "Voice: AI". If you recorded it yourself, change that line.

## Query test

- "russian empire in hindi": "Russian Empire" in the title, "Russian Empire की पूरी कहानी है, Hindi में" in line 1.
- "russia history in hindi": Russia in the title, Russia + Hindi in line 1, both in the tags.
- "russia india 1801 cossacks" / "russia ne bharat par hamla": the title and line 1.

## Fact notes (checked 1 Dec 2026, `public/russia/script_draft.md`)

- 1801 Indian March: about 22,000 Don Cossacks ordered toward India in January 1801, recalled after Paul I was killed
  on 23 March 1801; they never reached India. Sources disagree on the commander (Orlov or Platov), so the video names
  neither.
- Wakhan: set by the 1895 Russia–Britain settlement (Pamir Boundary Commission) as a buffer so the two empires would
  not touch. India's official map shows India bordering Afghanistan along it; the video uses India's official boundary.
- "300 साल" (the Romanov dynasty, 1613–1917) and "दो सौ साल" in scene 81 (the empire, 1721–1917) are both right.
- Disputed numbers carry "करीब" or "*अनुमान" on screen: population in 1700 and 1796, Borodino losses, the 1812
  retreat, WWI dead.
- The script listed these to confirm before the VO, and there's no note that they were: Narva army sizes, the Poltava
  ratio, the Sevastopol siege length (349 days), the 1897 census total and the 44% Russian-speaker share, and the ×4
  price rise by 1917.
