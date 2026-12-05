# Russian Empire (1598–1917): upload kit

Our long-form documentary on the map: 29:00, 3840×2160, 30 fps. The creator joined the 86 scene renders into the
final file themselves.

**Thumbnails** (each has a 4K copy, `_4k.jpg`, 3840×2160; upload the 1280×720 one, all under 2 MB):
- `russia_thumb1.jpg`: the Cossacks on the snow, the 1801 route on the map ending on India, "1801 · निशाना?" (**main**)
- `russia_thumb2.jpg`: the empire of 1914 in red, Nicholas II, "1917 · सिर्फ़ 8 दिन"
- `russia_thumb3.jpg`: Moscow burning, "1812 · मॉस्को जला"

Built in code from the video's own map and images: `src/russia/cover.tsx`
(`npx remotion still src/russia/cover.tsx RUThumb1 out.png --scale=2`).

## Title + thumbnail pairs

Use pair 1. If its CTR is weak after 48 hours, switch to pair 2 (YouTube's "Test & compare" can run all three).

1. **Main** (the India angle, the video's own hook, frame 0)
```
Russia ने भारत पर 22,000 Cossacks भेजे थे | Russian Empire in Hindi
```
Thumbnail 1. The title says what happened, the thumbnail adds the year and the question ("निशाना?") over India.

2. Backup (the fall)
```
300 साल का Russian Empire कैसे गिरा? | Romanov 1613–1917
```
Thumbnail 2. The title asks how; the thumbnail answers how fast ("सिर्फ़ 8 दिन").

3. Backup (Napoleon)
```
जिस रात Napoleon पहुँचा, उसी रात आग लगी | Russian Empire in Hindi
```
Thumbnail 3.

Checked with `title.py`: all carry a number or a name and stay short in the part a phone shows first. The checker
can't read Devanagari for repeats, so title and thumbnail words were compared by hand: no pair repeats a word.

## Description

```
Russia ने 1801 में भारत पर हमले के लिए क़रीब 22,000 Cossacks भेजे थे। ये Russian Empire की पूरी कहानी है, Hindi में, नक़्शे पर:
एक ख़ाली गद्दी से शुरू होकर दुनिया के छठे हिस्से तक फैला Romanov राज, और फिर 1917 में सिर्फ़ 8 दिन में ख़त्म।

Peter the Great और समुंदर की तलाश, Catherine the Great और Black Sea, Napoleon और जलता हुआ Moscow, Crimean War, 1861 में Serfdom का अंत, Central Asia और भारत की सरहद तक The Great Game, Trans-Siberian Railway, Tsushima में 38 में से सिर्फ़ 3 जहाज़, 1905, पहला विश्वयुद्ध, और February Revolution। आख़िर में तीन सवालों के जवाब: Russia इतना बड़ा कैसे बना, इतने साल जीतता क्यों रहा, और 8 दिन में गिरा क्यों।

Chapters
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

आपके हिसाब से सबसे बड़ी वजह कौन सी थी: 1, 2 या 3? Comment में लिखो।

#RussianEmpire #RussiaHistory #HistoryInHindi #Romanov #NullDynasty

---
Map: Sentinel-2 cloudless 2024 by EOX (CC BY 4.0). Terrain: AWS Terrain Tiles (SRTM), open data. Borders: Natural Earth (public domain); India's boundary as per the Government of India. Historical borders are simplified.
Portraits, period scenes and props are AI illustrations, and the live-action shots are AI video; both are labelled on screen. Voiceover: AI voice.
No music. Sound effects: Sonniss GDC bundles and our own effects. Fonts: Google Fonts (OFL).
```

Chapter times are the scene start times in `public/russia/scene_words.json`. They assume the joined file starts with
scene 1 at 0:00 and has nothing added between scenes. If anything was added at the front, shift every time by that
amount. YouTube needs 0:00 first, at least 3 chapters, each at least 10 s: all pass.

**Before publishing, confirm the voice line:** the script was written for ElevenLabs (`public/russia/elevenlabs_script.txt`),
so the credit says "AI voice". If the creator recorded it, change it to their own voice.

## Tags

```
russian empire, russian empire in hindi, russia history in hindi, romanov dynasty, peter the great, catherine the great, napoleon moscow 1812, russia india 1801 cossacks, great game, crimean war, tsushima 1905, russian revolution 1917, february revolution, nicholas ii, null dynasty
```

## Settings

- "Altered or synthetic content": **Yes** (AI voice, AI illustrations, AI video).
- Category: Education. Language: Hindi. Captions: upload the Hindi subtitles if made; the auto-captions mishear
  Russian names.
- End screen: the last 10 s (from 28:50) is the "1, 2 या 3?" comment ask; put the end-screen cards on the right half
  so they don't cover the three cards in the middle.

## Pinned comment

```
तुम्हारे हिसाब से Russian Empire के गिरने की सबसे बड़ी वजह कौन सी थी?
1: पीछे छूटा   2: सारी ताक़त एक आदमी के हाथ में   3: अंदर से जुड़ा नहीं था
सिर्फ़ नंबर लिखो 👇
```

## The three search queries this should win

- "russian empire in hindi": in title 1 and 3, and the first line of the description
- "russia history in hindi": Russia + Hindi in the title, "Russian Empire की पूरी कहानी, Hindi में" in line 1
- "russia ne bharat par hamla" / "russia india cossacks 1801": title 1 and line 1

## Fact notes

`public/russia/script_draft.md` ("Fact notes", checked 1 December 2026). The 1801 march: about 22,000 Don Cossacks
ordered toward India in January 1801, recalled after Paul I was killed on 23 March 1801; they never reached India.
