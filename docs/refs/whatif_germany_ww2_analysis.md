# Reference: "What if Germany won WW2" (vertical Short, 1:29.5)

Study only. The video, its frames, audio and full transcript stay out of the repo and out of our videos.
Source: the creator's Drive upload (Dec 14). 1080x1920, 60 fps, AAC stereo, 89.5 s, English VO.

## What it is

A 2D cartoon "what if" history Short. Simple round-headed characters (white bean faces, dot eyes, brows and a
mouth for every expression) in uniforms and suits, thick dark outlines, flat colour with one soft shade, muted
earthy palette, painted backgrounds. Limited 2D puppet animation (moving limbs, faces, props) with a gentle
camera push on most shots. Maps are hand-drawn: cream land, blue sea with ripple lines, one flat colour per
power, hand-lettered labels.

## Script: the shape (248 words, about 166 words a minute)

| Time | Beat | Device |
|---|---|---|
| 0.0 to 2.7 | "What if Germany won World War 2?" | The title as the hook; frame 0 is the outcome picture (a soldier with a flag on a hill over fallen enemies), not a title card |
| 2.7 to 6.2 | "To answer the what, we gotta answer the how" | Promise of a method; a dial turns from WHAT? to HOW? |
| 6.4 to 16.6 | "Hitler made three massive blunders": 1, 2, 3 | A numbered list, keyword in red, one picture gag per item |
| 17.0 to 25.4 | "So let's flip that": each blunder reversed | The list answered point by point |
| 25.4 to 45.5 | "It's wild, but honestly doable": two supporting claims | Plausibility evidence |
| 45.8 to 50.5 | "Now the Reich grows from this to this. What now?" | Midpoint re-hook: a second question at 50 s |
| 50.5 to 64 | "Instead of fantasizing, look at past empires": Rome, too big to hold | Historical precedent, the map shrinking year by year |
| 64 to 84 | Best case: the empire splits East and West, one rots, falls apart, the cycle repeats | Prediction told on one map |
| 84 to 89.3 | "Germany is right back where it started. Oh well, time for World War 3!" | Ironic twist; the closing globe spin repeats the earlier one, so the Short loops |

What makes it work: one question, a promised method, a numbered structure the viewer can track, a second
question at the midpoint, a precedent that turns the premise around, and a punchline that loops.

## Say-show: every line has a literal picture gag

- "answer the how": a dial clicked from WHAT? to HOW?
- "letting Britain breathe": a British soldier hugging an oxygen tank
- "declaring war on the US": the dictator slapping down a stamp on a US flag
- "let's flip that": his head flips upside down
- "in the summer": a soldier under a beach umbrella
- "makes peace with the US": a handshake with Uncle Sam
- "slap an eagle on everyone's passport": a passport stamped, Rome burning behind it
- "one will rot": skeletons beside an EAST signpost
- dates as spinning-globe captions (1,423 AD, 563 AD, 117 AD), years ticking on the Rome map

## Edit and pacing

- About 24 shots in 89.5 s: a new picture every 3.7 s on average, and something moves inside every shot.
- Mostly hard cuts. Special moves: a gas-cloud wipe (41 s), a globe spin into the past (51 s, 88 s), a school
  pull-down map (64.5 s), a slow push into a face before a punchline (17 s).
- Maps carry the second half (45 to 89 s): region fills changing on the word, labels popping in.

## Captions

- All caps, a bold comic display face, white with a dark outline and a soft shadow, centred at about 70 % of
  the frame height. Small: cap height about 2 % of the frame.
- Built word by word as spoken (one to five words on screen), with keywords in red (WON, THREE MASSIVE
  BLUNDERS) and numbered items ("1.- ATTACKING...").

## Sound

- One male narrator, casual, ironic, fast (166 wpm), with short gaps (0.25 to 0.55 s) only at the joins.
- A bed runs under the whole voice (the gaps never drop below about -40 dB; mostly -30 to -35 dB), plus
  SFX on actions: an explosion at 22.5 s, heavy low rumble and fire from 55 to 64 s (Rome burning), and the
  globe whooshes.

## Weak spots (where our version can beat it)

- Facts: "attacking the Soviets in the winter" is wrong as stated. Barbarossa began on 22 June 1941; the
  failure was a summer campaign that dragged into winter, so "flip it: invade in the summer" flips nothing.
  "Ireland was neutral, so they could've hopped into mainland Britain" does not follow. "Much of the US public
  was weirdly pro-German" overstates it: there was a strong isolationist streak, but most Americans favoured
  the Allies after 1939.
- Tone: the Holocaust line ("if the Nazis hadn't opened the gas chambers, maybe the sympathy would've lasted")
  is glib. SS runes appear on helmets. Both are a monetisation and reputation risk; our version would leave
  out Nazi symbols and treat atrocities seriously or not as a gag.
- Captions are small for a phone screen.

## How we would make one like it

- Characters: the 3D toon pipeline (`tools/saddam3d`: build, rig with fingers and a talking mouth, keyed
  acting, springs) gives the same flat-shaded, outlined look in 3D, with real camera moves. Each new
  character needs its own build; the rig and animation tools carry over.
- Maps: our map stack (Natural Earth, India's official boundary), restyled flat and hand-drawn for this look.
- Captions, SFX and the edit: Remotion or HyperFrames, as on our other videos (no music; literal SFX).
- Cost: every shot is its own set, props and acting. Rendering is CPU-bound (720p about 6 s a frame,
  1080x1920 more), so a 90 s Short at 30 fps is several hours of render on top of the build.
