# Nitish Rajput: every transition timed, every sound placed (study, 7 Dec 2026)

Companion to `nitish_rajput_analysis.md`. That file covers what he shows and why. This one measures how the edit moves:
each transition's type, length and speed curve, and each sound's type, level and position against the picture.
Study only: nothing of his goes into our videos.

## How it was measured

- **Picture.** All five videos were decoded frame by frame at their native 60 fps (Saddam 59.94). Every frame was
  scored for brightness, colour, change from the previous frame and sharpness, and a 16x9 thumbnail was kept.
  Repeat frames (his 24/30 fps clips inside the 60 fps timeline) were removed first. Each transition was then sorted
  by rule: hard cut, same-layout cut, jump cut, dissolve, whip, dip to black, white flash, light leak, or animated
  move.
- **Checked by eye.** Every class was checked on frame sheets (2 frames before, the start, the middle, the end, 2 frames
  after) and the rules were fixed until the sheets agreed. The first pass called half the clipping cuts "flickers" and
  half the 3D shots "pop-ins". Both were fixed. Hard cuts were 11 of 12 correct on the last check.
- **Animated moves.** The automatic sub-labels for these (wipe, reveal, zoom) were only about 60% right at this size,
  so the mix below comes from **hand-labelling a random sample** of animated moves in each video. Talking-head
  movement (his hands, leaning) was taken out: it isn't an edit.
- **Sound.** Nine sections were split into voice and music+SFX stems (Demucs). In the music+SFX stem every event
  5 dB or more above the bed was logged and typed. Bed levels were measured under and between VO lines, and every
  event was matched against the picture changes.
  - Sections: Pahalgam preview, clipping montage and climax; Balochistan preview and 13:50; Partition preview and
    20:30; Gaza preview; Saddam capture.
- Sheets and notes stay in the session scratchpad (`snd/catalogue_1.jpg` to `snd/catalogue_4.jpg`: 37 labelled
  transitions, 6 frames each), not in the repo.

## 1. The counts

Per minute of video. A "picture event" is anything that changes the picture: a cut, a transition, or an animated
move. A pop-in is a one-frame change to part of the picture (a label or card appearing).

| per minute | Pahalgam | Balochistan | Partition | Saddam | Gaza |
|---|---|---|---|---|---|
| picture events | 32.3 | 29.6 | 27.9 | 28.6 | 30.9 |
| hard cut | 10.40 | 11.55 | 8.24 | 8.11 | 7.68 |
| clipping cut | 6.23 | 4.45 | 3.55 | 2.76 | 1.65 |
| jump cut (A-roll) | 0.50 | 0.58 | 0.80 | 0.53 | 0.23 |
| soft cut 2-4f | 0.52 | 0.63 | 0.13 | 0.33 | 0.38 |
| dissolve | 1.84 | 1.56 | 1.94 | 1.67 | 2.19 |
| whip/smear | 1.09 | 1.19 | 0.76 | 1.52 | 0.65 |
| dip to black | 0.61 | 0.19 | 0.34 | 0.38 | 0.36 |
| white flash | 0.24 | 0.19 | 0.58 | 0.16 | 0.46 |
| light leak | 0.04 | 0.05 | 0.13 | 0.04 | 0.11 |
| animated move | 10.38 | 8.46 | 9.53 | 12.12 | 15.29 |
| pop-in | 0.48 | 0.78 | 1.88 | 0.96 | 1.88 |

Durations across all five videos:

| type | all five: count | median ms | p25–p75 ms |
|---|---|---|---|
| hard cut | 2217 | 17 | 17–17 |
| clipping cut | 894 | 17 | 17–17 |
| jump cut (A-roll) | 131 | 17 | 17–17 |
| soft cut 2-4f | 93 | 83 | 50–117 |
| dissolve | 451 | 417 | 267–651 |
| whip/smear | 256 | 400 | 250–617 |
| dip to black | 93 | 267 | 17–1150 |
| white flash | 82 | 376 | 17–675 |
| light leak | 18 | 775 | 580–1620 |
| animated move | 2742 | 683 | 417–1067 |
| pop-in | 300 | 17 | 17–17 |

What the counts say:

- **About 30 picture events a minute in all five** (28–32), but they come in bursts: the median gap is 0.7–1.5 s,
  and 11–30% of gaps are shorter than 0.1 s (barrages and strobes). Then a hold of 3–5 s while a camera move or a
  map animation runs. The longest unbroken holds (17–27 s) in Pahalgam, Balochistan and Partition are **all maps**:
  a slow drift with figures marching across it, region labels, a source line (Pahalgam 16:39, Balochistan 7:36, 13:59
  and 27:04, Partition 47:31). The map is the one picture he lets sit.
- **Hard cuts and animated moves split the work** (8–12 cuts and 8–15 moves a minute; Gaza and Saddam lean on
  moves, Pahalgam and Balochistan on cuts). Dissolves come about 2 per
  minute, whips about 1. Dips, flashes and light leaks are rare punctuation (under 1 per minute together).
- **Clipping cuts are their own grammar**: 1.7–6 per minute (most in Pahalgam, fewest in Gaza), the same white page
  and black vignette with a different headline highlighted yellow. They come in barrages of 4–8 pages, 0.25–0.5 s
  each.
- **Strobes:** 3–8 different pages inside 100–300 ms, one per frame at 30 fps (Balochistan 6:04.3: 5 clippings in
  183 ms; 15:27.5: 4 in 133 ms). This shows there are many sources without asking anyone to read them.
- **Jump cuts on his face** about once every 1–2 minutes, to take out a pause or restart a line. He doesn't punch in on
  them; the framing stays the same.

## 2. Each transition: length, speed curve and when he uses it

Durations are measured from the first changed frame to the last. "Frames" are at 30 fps, our render rate.

| Transition | Median length | Our frames (30 fps) | Speed curve | Where he uses it | Sound on it |
|---|---|---|---|---|---|
| Hard cut | 1 frame | 0 | — | Everything: 54% of cuts from face to B-roll, 67% from B-roll back to face | Usually nothing; the big ones land on a sub drop |
| Clipping cut | 1 frame | 0 | — | Barrages of 4–8 sources | One sweep under the whole barrage, then a dead stop |
| Strobe | 100–300 ms for 3–8 pages | 1 page per frame | — | "There's a lot of proof" | Inside the same sweep |
| Jump cut on his face | 1 frame | 0 | — | Removes pauses, same framing | None |
| Soft cut | 83 ms (50–117) | 2–3 | — | Cut with a 2–4 frame blend | None |
| Dissolve | 417 ms (267–651) | 12 (8–20) | ease-in-out | Map to map, image to image, face to scene; long ones (1.1 s) over the same map changing state | A soft swell (+3 to +4 dB) |
| Whip / smear | 400 ms (250–617) | 12 (8–18) | fast start, slow settle | Topic jumps, into the sponsor, between scenes | A whoosh with low weight (+7 dB low band) |
| Dip to black | 267 ms; long ones 0.6–1.7 s | 6 (out) + hold + 6 (in) | ease-in-out | Before a new act or a hard line | **The loudest sound in the edit:** a boom or impact on most (+11.5 dB) |
| White flash | 376 ms; some 1 frame | 1 or 12–20 | — | Photos, archives, the moment of an event; Partition uses it most | A hit or swell (+7 dB) |
| Light leak / colour burn | 0.8–2.3 s | 24–60 | — | Rare: grief, memory | Swell |
| Animated move | 683 ms (417–1067) | 20 (12–32) | ease-in-out, peak at 40% | See section 3 | A soft whoosh (+3.5 dB); a distinct hit on about 1 in 8 |

### Speed curves (measured)

- **Most moves (about half): ease-in-out with the speed peak a little before the middle**, at 35–42% of the move, and
  half the distance covered by 42–44%. In Remotion that is `Easing.bezier(0.45, 0, 0.35, 1)`: its speed peaks at 40%
  and it covers half the distance by 42%. A symmetric ease-in-out (`0.42, 0, 0.58, 1`) peaks at 50% and feels slower.
- **About a third: fast start, slow settle**, mostly whips (speed peak at 28%). `Easing.bezier(0.35, 0, 0.25, 1)`
  peaks at 29%.
- **About 15%: constant speed.** Slow pushes into a page or a map, under a VO line, never stopping.
- **Under 10%: slow start, fast finish** (a camera that accelerates into a cut).
- Example: Pahalgam 2:44.0–2:45.0, a camera move on the story map. The change per frame rises smoothly from 1 to about
  13 in the middle and falls back to 1, over 55 frames (0.9 s).

## 3. Animated moves, hand-labelled

97 random animated moves (20 from each video; three Gaza picks were only his own movement and were dropped),
talking-head movement excluded:

| Kind | Share | Per video (Pah / Bal / Par / Sad / Gaz) | What it is |
|---|---|---|---|
| Transition into a new picture | 41% (40) | 8 / 6 / 7 / 11 / 8 | listed below |
| Camera move inside the picture | 27% (26) | 3 / 7 / 6 / 3 / 7 | push into a page, dive on a map, pan across an image, 3D fly-through |
| Element enters, leaves or swaps | 20% (19) | 5 / 3 / 5 / 4 / 2 | source card slides onto the map, polaroid pops, label flies off, social bug |
| Build in place | 9% (9) | 4 / 2 / 2 / 1 / 0 | regions fill, arrow draws, highlight bar wipes across a quote, a hand stamps |
| Strobe | 3% (3) | 0 / 2 / 0 / 1 / 0 | 3–5 pages in under 200 ms |

The 40 transitions into a new picture, each one seen on a frame sheet (lengths are the measured move):

- **Stylised dissolve** (8): the face crumbles to ash and particles into the next scene (Balochistan 37:47.3, 817 ms),
  a silhouette mask (Pahalgam 10:43.3), a red smoke burn (Partition 23:25.2), a light-leak blur onto a card (Pahalgam
  21:25.7), a page of text that dissolves into the scene it describes (Saddam 13:04.7, 2.8 s).
- **Slide/push from an edge** (5): face to B-roll as a panel sliding up from the bottom (Balochistan 8:22.4, 733 ms),
  B-roll pushed out sideways to reveal his face (Pahalgam 7:38.1, 383 ms), a fast 267 ms slide-up back to camera
  (Pahalgam 6:21.8), a document pushed off by the scene (Saddam 40:28.6, 701 ms).
- **Pull-out into a page or onto the desk** (5): a portrait pulls back until it is the photo in a newspaper (Saddam
  16:21.1, 817 ms; 33:07.4); **his talking head shrinks into a framed photo lying on a desk beside the source
  document** (Gaza 27:55.3, 783 ms; 23:27.8); a plaque pulls back into the room it hangs in (Gaza 16:17.6).
- **Paper tear / page curl** (5): a torn edge sweeps to the next clipping (Pahalgam 44:36.6, 850 ms), a page curl to
  the next page (Saddam 11:30.5, 384 ms) or onto his face (Partition 21:20.8), a torn split pulls apart onto the talking
  head (Partition 48:22.3), a tear into the sponsor (Gaza 43:20.1).
- **Fade up from dark, light or texture** (4): the figure appears as the light comes up (Partition 26:55.8, Gaza
  45:14.8); a blank paper texture becomes the page (Gaza 8:13.2, 1.3 s).
- **Zoom-through** (3): the camera pushes into a framed picture until it is the frame (Partition 23:37.2, 1.8 s), into
  a word on a page with motion blur and out on the next document (Balochistan 28:02.8, 1.1 s), into a poster and cuts
  on the face (Saddam 13:17.1).
- **Object wipe** (3): falling money covers the frame (Pahalgam 19:48.2, 600 ms), a flag sweeps across (Saddam
  37:59.7, 551 ms), a 3D map piece flies past the camera into the scene (Saddam 34:47.8, 551 ms).
- **Card wipe** (2): a news card slides up over the scene and the scene behind it changes (Pahalgam 33:15.0, 850 ms);
  an article slides away to reveal the flag map (Partition 51:17.7).
- **Match dissolve** (1): his lamp stays where it is while the room around it becomes an AI library scene (Saddam
  1:26.9, 1.55 s).
- **Map to 3D pop-up** (1): soldiers rise out of the map while the camera pushes in (Balochistan 12:30.0, 1.2 s).
- **Inset grows to full frame** (1): a circle on the map grows into footage with a flash (Balochistan 36:24.4,
  2.6 s). Outside the sample: a clipping holding his video grows into the live talking head (Balochistan 2:52.0).
- **Kinetic number punches through** (1): "01" fills the frame and lands as "2019" (Pahalgam 19:04.3, 933 ms).
- **Blur whip** (1): Saddam 38:12.7.
- Outside the sample: a **cloud dive** from his face down through clouds onto the map (Balochistan 3:37.0, 1.5 s) and a
  **film strip** sliding off to reveal the map (Balochistan 16:46.7, 1.2 s).

Camera moves inside a picture: a push into a newspaper headline at constant speed (Pahalgam 29:02.9, 1.3 s), a map
dive to the place with a source card arriving at the end (Balochistan 39:09.9, 1.8 s), a pan across an AI image
(Balochistan 6:45.6), a pull-back from an archive photo revealing its frame and label (Partition 11:27.4). Elements:
cards slide or drop onto the map, polaroids pop, social bugs pop beside his face, labels fly off. Builds: map regions
fill one after another, arrows draw, highlight bars wipe across quotes, a hand stamps a passport or a symbol.

## 4. Face ↔ B-roll boundaries

- **Into B-roll** (781 across all five): 54% hard cut, 27% animated (slide-up panels, the face dissolving or
  shrinking onto the desk, inset grows), 6% dissolve, 5% whip, 3% dip to black, 2% white flash.
- **Back to his face** (684): 67% hard cut, 17% animated (slide or push back), 7% dissolve, 4% whip.
- So the way out to pictures is dressed up more often than the way back. He returns to camera plainly, on the line
  he wants to say to the viewer.
- The timeline scrubber and source lower thirds often stay on screen across the boundary (Balochistan 8:22.4), which
  makes the cut feel like one continuous piece.

## 5. Rhythm across a video

| Picture events per minute | Pahalgam | Balochistan | Partition | Saddam | Gaza |
|---|---|---|---|---|---|
| first 90 s | 63 | 37 | 73 | 65 | 91 |
| 0–5 min | 47 | 35 | 41 | 40 | 43 |
| 5–10 min | 34 | 30 | 27 | 35 | 41 |
| 10–15 min | 30 | 25 | 27 | 27 | 25 |
| 15–20 min | 29 | 30 | 30 | 25 | 28 |
| 20–25 min | 28 | 14 | 26 | 28 | 24 |
| 25–30 min | 43 | 21 | 23 | 19 | 24 |
| 30–35 min | 30 | 25 | 21 | 24 | 26 |
| 35–40 min | 17 | 55 | 14 | 41 | 23 |
| 40–45 min | 32 |  | 30 | 24 | 30 |
| 45–50 min |  |  | 19 | 18 | 10 |
| 50–55 min |  |  | 27 | 24 |  |
| median gap (s) | 0.90 | 0.68 | 1.33 | 1.50 | 1.43 |
| gaps under 0.1 s | 30% | 29% | 19% | 17% | 11% |
| longest hold (s) | 27 | 24 | 27 | 17 | 17 |

- **The preview runs hottest:** 63–91 picture events a minute in the first 90 s (Gaza 91), about double the body.
  Balochistan is the exception (37): its preview holds longer on maps.
- **Each video has one fast act**, the clipping- and strobe-heavy "here is the evidence" act (Pahalgam 25–30 min,
  Balochistan 35–40, Saddam 35–40, Gaza 5–10), **and one slow stretch** where a 3D re-enactment or a map runs on
  camera moves without cuts (Pahalgam 35–40, the climax; Balochistan 20–25, the treaty scenes; Partition 35–40;
  Saddam 45–50; Gaza 45–50).
- **Cuts and the voice:** in the preview, 65–72% of cuts fall in the gap between VO lines, on the drop. In the body
  they fall mid-sentence, and no closer to syllables than chance: he cuts on meaning (when the thing is named), not on
  speech rhythm.

## 6. Sound, sound by sound

### Levels

| | Preview | Body | Climax |
|---|---|---|---|
| VO | -17 to -20 dBFS | -20 to -24 | -20.5 |
| Bed under VO | -26 to -27 (0–10 dB under) | -37 to -45 (15–25 dB under) | median -43, moving -28 to -62 |
| Bed between lines | -16 to -18 (as loud as the voice) | -35 to -40 | — |
| Booms (peak) | -10 to -13 | -12 | -10 to -12 |
| Loudness, whole video | -16 to -18 LUFS, LRA 2–6 | | |

Booms go in the gaps between lines, almost never on top of a word.

### His ten moves

1. **Sub drop.** A low tone gliding 90 Hz → 40 Hz over 2–4 s, with a hit on top, peaking at -10 to -13. It lands on
   the cut (onset within 0.1 s; the attack sometimes starts up to 0.4 s early). In the preview, one every 4–13 s:
   Pahalgam 0.0, 4.8, 9.8, 19.8, 32.6, 43.9, 57.8, 70.5, 80.2; Partition 0.0, 7.3, 11.8, 18.9, 27.9, 35.0, 42.6, 59.9.
   59% of all sub booms sit on a picture change, against about 10% for a random moment.
2. **Riser that peaks on the cut.** 1–4 s of noise with rising partials under the end of a line, peaking within 1–2
   frames of the cut (-23, -6 and -16 ms measured in the Pahalgam climax). The longest (4 s, Partition 55.8–59.8)
   leads into the title.
3. **The hole.** The bed drops 20–40 dB for 0.7–7 s right before a boom: Partition 33.2–34.6 (1.4 s at -65),
   Pahalgam 1:22.0–1:24.3 (fade, 0.7 s of total silence, title on a boom), Pahalgam climax 35:26–35:33 (7 s). The
   silence makes the hit.
4. **The preview unit.** Drop → VO line over a quiet bed → riser → hole → drop, every 5–13 s. Pahalgam,
   Balochistan and Partition run it identically, for 60–85 s, ending on the title boom.
5. **One sweep under a clipping barrage.** Pahalgam 8:34.3–8:36.7: one loud broadband sweep (-20, as loud as the VO)
   under all four cuts, then a dead stop into 2.5 s of near-silence under the next line. Not one whoosh per page.
6. **Tick and hit rolls.** Five 600 Hz ticks 0.3 s apart (Pahalgam 8:43.8); six hits 0.5 s apart (Saddam
   50:56.9–51:00.4); Gaza's preview has rolls of eight hits in 1.4 s on white flashes.
7. **Chime on a pin or a clock.** Pahalgam 38:44.7 and 38:47.3 on the clock stamps, Saddam 49:17.3 on the Tikrit pin.
8. **Held ring.** A 2–5 s sine at 2.2–3 kHz after a hit, for shock: Pahalgam 36:54.8, Balochistan 14:22.7,
   Saddam 49:39.4. A 2.2 kHz tone also sits under the "1000 TICKETS" counter (Pahalgam 38:54.8, 1.9 s).
9. **A new cue every 20–40 s, entered on a hit.** In the Pahalgam climax: 2087, 2150, 2162, 2186, 2233, 2276, 2307,
   2343, 2475, 2504, 2543 s. In the Partition body, booms are 38 s apart, each on a cue change; before one, the bed
   narrows to a single held low note for 2 s.
10. **Respect silence.** The violence in the Pahalgam climax (39:57–41:08) is narrated almost dry (bed -55 to -62).
    After the memorial boom (42:18.6) comes the only VO pause in eight minutes (3.5 s).

### Which transitions get a sound (9 sections, about 780 transitions)

Rise of the music+SFX stem at the transition against a random moment in the same sections:

| Transition | n | 2.5–9 kHz vs a random moment | under 150 Hz vs a random moment | a distinct sound within 0.1 s |
|---|---|---|---|---|
| dip to black | 20 | +11.5 dB | +7.5 dB | 55% (mostly sub booms) |
| white flash | 19 | +7.4 dB | +5.8 dB | 32% (swells, hits) |
| whip / smear | 33 | +2.9 dB | +6.6 dB | 16% |
| hard cut | 274 | +3.3 dB | +3.9 dB | 33% (risers, sub booms) |
| animated move | 207 | +3.5 dB | +2.9 dB | 13% |
| dissolve | 38 | +2.7 dB | +3.8 dB | 11% |
| clipping cut | 132 | -0.9 dB | +1.0 dB | 12% |
| jump cut on his face | 13 | -0.2 dB | -4.8 dB | 15% |
| his own movement (not an edit, the control) | 33 | +1.0 dB | -2.2 dB | — |

Nine sections: Pahalgam preview, clipping montage and climax; Balochistan preview and 13:50; Partition preview and
20:30; Gaza preview; Saddam capture. Of all the sound events, sub booms sit on a picture change 59% of the time,
low impacts 38%, risers 27% and short hits 16%.

- **Dip to black is the loudest moment in the edit**: a boom or impact on most of them (+11.5 dB high band, 55% with
  a distinct event, mostly sub booms).
- **White flashes carry a hit or swell** (+7 dB). **Whips carry a whoosh with low weight** (+6.6 dB under 150 Hz).
  **Dissolves and animated moves carry a soft swell** (+3 to +4 dB), rarely a distinct hit.
- **Plain cuts carry a little** (+3 to +4 dB). 33% have a distinct event within 0.1 s, mostly risers and sub booms on
  the important cuts.
- **Clipping cuts and jump cuts carry nothing of their own** (below the random moment). The barrage gets one
  sweep, as in move 5.
- Most risers (73%) and short hits (84%) sit away from any picture change: they are the music's own texture, not
  sync. The sub booms are the sync.

## 7. Our version

Our map stays the core and our rules stand: no music (creator, Nov 26), literal SFX only, copyright-free credited
sources, India's official boundary, AI labelled, no Gemini star, 4K. What carries over from him is timing, placement
and level, not his sounds.

**Picture (30 fps):**

- Cuts and moves in roughly equal number. Inside B-roll, a picture event every 1–3 s, faster in the preview (one every
  second) and in the evidence act. Let one camera move run 3–5 s when the map is telling the story.
- Default move: 20 frames, `Easing.bezier(0.45, 0, 0.35, 1)`. Whips: 12 frames, `Easing.bezier(0.35, 0, 0.25, 1)`.
  Slow pushes under a line: linear, never stopping. Dissolves: 12 frames (long ones 30–33 over the same map changing
  state).
- Source cards (our own typeset cards, not screenshots) in barrages of 4–6, 8–15 frames each, and a 3–5 card strobe
  at one card per frame when the point is "there is a lot of evidence".
- Dip to black (6 + hold 15–30 + 6 frames) only before a new act or a hard line, always with a boom.
- Into the pictures: dress the cut (slide-up panel, inset that grows, map dive). Back to the face: plain cut.
- His transitions that fit our tabletop and "through the map" rule (CLAUDE.md, Dec 2):
  - the zoom-through into a picture lying on the board, and its reverse, the pull-out where a picture shrinks back
    into a photo on the board (his Gaza 27:55 move, with our map in place of his desk)
  - the map pop-up (ours already)
  - the inset that grows from a pin into footage
  - the cloud dive onto the map
  - the match dissolve, keeping one object in place while the world around it changes
  - the card wipe and the paper tear between sources
  - the kinetic number that punches through
  Hard cuts stay for cuts between maps and inside a barrage. Cuts to footage still go through the map.

**Sound (no music, literal only):**

- **Keep his placement.** A big low sound on the act cut or the reveal, landing within a frame of the cut. A build
  that peaks on the cut. A hole of silence before the hit. One event under a whole barrage, not one per card. Ticks
  in a roll for counting. Silence for the worst moment.
- **Swap the source for the literal thing on screen:**
  - The drop: a heavy literal impact, its low end boosted (a gate closing, a stamp, a stone, a train coupling).
  - The riser: wind rising on a map dive, a train approaching, paper rushing.
  - The barrage sweep: a paper flurry rising and cut dead.
  - Tick rolls: a clock, a typewriter, a telegraph.
  - Chimes: only where a clock or a bell is on screen.
  - The held ring: only after an on-screen blast.
- **Levels to match:** VO about -20 dBFS (whole mix -16 to -18 LUFS). SFX under a line 15–25 dB below the VO.
  Impacts peak -10 to -12, in the gap between lines. In the preview, SFX can come up to 0–10 dB under the VO.
- **The gap a bed would fill:** his bed is under every line and ours is empty. A literal room tone or ambience of the
  place on screen, 25 dB under the VO, would fill it. That is the creator's call, since it's close to the no-music
  rule.
