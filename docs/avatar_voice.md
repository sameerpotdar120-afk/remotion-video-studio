# NullDynasty avatar: ElevenLabs voice (Dec 13)

The voice of the channel's avatar (the bearded, masked presenter in `docs/avatar_prompt.md`). Made with ElevenLabs
Voice Design. Sources: ElevenLabs Voice Design docs (prompt format `Native <Language>. <Gender>, <Age>. <Quality>.
Persona. Emotion. Timbre/pacing/delivery`; state language and dialect in the first sentence; don't say "accent" for
intonation; no FX words like reverb or echo; preview text must match the voice, 100-1000 characters, longer is more
stable; higher guidance for accent accuracy), plus common documentary-narration guidance (measured pace, warm but
authoritative, clarity over depth).

## The full voice spec (what we want, used to judge the options)

- **Who:** Indian man, 26-28, the channel's history and geography storyteller. A sharp, well-read elder brother, not a
  news anchor, not a movie trailer, not a motivational speaker.
- **Language:** native Hindi, standard North Indian (Delhi) Hindustani, no regional dialect. English words inside Hindi
  (कॉरिडोर, बॉर्डर, नॉर्थ-ईस्ट, million) in fluent, natural Indian English: crisp and correct, never put-on American or
  British. Full English sentences sound like an educated Indian speaker.
- **Pitch and timbre:** mid-low baritone, warm chest resonance, a slight husky grain, smooth and rich. Not deep and
  booming, not thin or nasal, not breathy.
- **Pace:** about 2.6 Hindi words per second (the creator's recorded pace, `docs/voice_profile.md`), roughly 150-160
  words a minute. A little brisk on setup and facts, slower and lower on reveals.
- **Pauses:** a short beat before key numbers, names and twists ("बस... 22 किलोमीटर"). Never long dead air.
- **Intonation:** curious rise on questions ("तो क्या होगा?"), firm fall at the end of statements; sentences never
  trail off or go sing-song.
- **Diction:** every consonant clear, retroflex sounds (ट, ड, ड़) real, numbers spoken cleanly.
- **Emotion range:** curious, confident and warm by default; quietly dramatic for reveals; serious and respectful for
  wars, disasters and communities; light and amused for odd facts. Never shouting.
- **Sound:** close-mic, dry studio recording, clean, no room echo, no hiss, no mouth clicks. Not muffled even though the
  avatar wears a mask.

## Paste into ElevenLabs (Voices → Voice Design)

Prompt (887 characters):

```
Native Hindi, standard North Indian Hindi as spoken in Delhi (clean Hindustani, no regional dialect), with fluent, natural Indian English for the English words he mixes in. Male, 26-28. Studio quality. Persona: young Indian history and geography storyteller. Emotion: curious, confident, warm. Mid-low baritone with a warm chest resonance, a slight husky texture and close-mic presence; smooth and rich, never booming, never nasal. Steady, engaging pace, a little brisk on facts, slowing down and dropping lower for big reveals, with short deliberate pauses before key numbers and names. Crisp diction, every consonant clear, sentences end firm and confident instead of trailing off. Sounds like a sharp elder brother telling you something surprising about a map: intriguing, sure of his facts, quietly dramatic, never shouty, never salesy, never a news anchor or a movie-trailer voice.
```

Text to preview:

```
सोचो... भारत के नक्शे पर एक जगह ऐसी है, जहाँ पूरा नॉर्थ-ईस्ट बाकी देश से बस एक पतली-सी पट्टी से जुड़ा है। इसे कहते हैं सिलीगुड़ी कॉरिडोर, या चिकन्स नेक। सबसे पतली जगह पर ये बस 20 से 22 किलोमीटर चौड़ा है। एक तरफ़ नेपाल, दूसरी तरफ़ बांग्लादेश, और ऊपर भूटान। अब सोचो, अगर ये रास्ता एक दिन के लिए भी बंद हो जाए... तो क्या होगा?
```

Settings: model Eleven v3 if offered; Guidance Scale toward the high end (ElevenLabs advises high values when accent accuracy matters) because the language and
dialect matter; Loudness at default.

## Picking and saving

- Each Generate gives three voices. Play all three on the preview, then judge them against the spec above in this
  order: Hindi sounds native (not an English voice reading Hindi), English words sound Indian and fluent, timbre warm
  and mid-low, pace and pauses, no artefacts.
- Generate 3-4 rounds (9-12 voices), keep the best two, then test both on a real script line with a number and an
  English word, and on one full English sentence.
- If the Hindi sounds foreign: lower Guidance a little and put "Native Hindi speaker from Delhi" at the very start.
  If it's too deep or dramatic: change "mid-low baritone" to "medium-pitched male voice". If it's too slow: "brisk,
  energetic pace".
- Save the winner as "NullDynasty Narrator". Use Eleven v3 for the VO with stability around Natural.
- Disclose on upload (YouTube "Altered or synthetic content": Yes), and check that the ElevenLabs plan allows
  commercial use.

## English test script (Dec 13)

For testing the saved voice on full English sentences (Indian English, natural, not American or British):

```
Look at India on a map. From Gujarat in the west to Arunachal Pradesh in the east, the country stretches across nearly thirty degrees of longitude. By the sun alone, that's almost two hours of difference. When the sun rises over Arunachal, Kutch is still in the dark. And yet... the whole country runs on one clock. Indian Standard Time. One time zone for more than 1.4 billion people. So in the northeast, in winter, it gets dark long before the working day ends. Which raises a simple question: why does India still have just one time zone?
```
