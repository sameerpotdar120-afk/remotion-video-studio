# Nitish Rajput: on-screen text, cards and transitions (study, Dec 8)

Written after the creator's verdict on the Alexander intro v1 (Dec 8): "map animation is good, but on-screen text,
motion and transitions are nothing in front of Nitish". Every point below was checked on his frames (Pahalgam 1:18–8:05
at 10 fps, full-size stills) next to ours at the same kind of moment. Study only: nothing of his goes into our videos.

## The gap we had (intro v1)

| Moment | His | Ours (v1) |
|---|---|---|
| Big type (years, titles, key words) | heavy geometric sans, white face with a slight top-to-bottom gradient, a 3D bevel/extrude, a deep soft shadow; placed beside the subject, never like a subtitle | medium-weight serif/rounded type, flat, centred over a busy map |
| How type arrives | the mechanic carries meaning: digits roll like an odometer with vertical motion blur (≈0.5 s, staggered), a name rides in on a tape strip, a word types on in a distressed face | words fade in one by one |
| Background under type | the scene darkens or blurs behind the words; the camera keeps pushing | the map stays at full brightness |
| Source clipping | torn paper with burnt and stained edges, tilted 3–6°, lit and shadowed inside the scene; text big enough to read; yellow marker strokes wipe across the key lines one after another while the camera pushes in | a flat scroll seen square-on, tiny text, red boxes |
| Name labels | big, bold, on a tilted grey tape strip, or stacked on the person (one word red) | small white box, tiny text |
| Cut-out people | cut-outs often B&W on a coloured scene, a thick white sticker outline, a red censor bar where needed | soft-edged map card (keep: it's our approved MapPerson) |
| Title card | metallic textured 3D letters, rim light, embers rising, a fire glow, smoke, a slow push | flat orange text fading over terrain |
| Numbers | "2018": heavy 3D digits rolling in; "01" punches through the frame and lands | plain white digits scaling in |
| Whips | directional smear along the move with a light streak, ≈0.4 s, fast start, slow settle | all-over blur that turns the map to mush |
| Exits | hard cuts, whips, silhouette/shape masks, a page tearing; dissolves are rare (6%) | several crossfades |
| Texture | vignette, dust, embers, light leaks, film scratches on archive cards; every still keeps moving | clean flat cards, static |

## The spec we build to

- **Type.** Hindi: Poppins Black/ExtraBold (Devanagari, OFL); English: Poppins/Montserrat Black, tracked caps for
  sub-lines. Face white→#d8d8d8 gradient, extrude 6–10 px down-right in #2a2a2a→#111, a 24–40 px soft black shadow,
  one accent word in gold (#E8B43A) or red (#D7263D). Sizes: key words 120–220 px at 1080p; sub-lines 34–44 px.
- **Entries (pick by meaning).** Slam (scale 1.35→1 in 5 f, blur 14→0, 6 f camera shake, a dust puff) for verdicts;
  odometer roll (per-digit strips, vertical blur by speed, 14–18 f, staggered 2 f, 1 f overshoot) for numbers and
  years; tape label (strip wipes in 8 f, rotated −3°, text rides with it) for names; word rise (y 40→0, blur 10→0,
  rotateX 35°→0, 7 f per word, 3 f stagger) for sentences.
- **Behind type.** Darken the scene 25–45% and blur it 3–6 px under big type; keep the camera push running.
- **Clippings.** Seeded jagged torn edge, paper texture, burnt/stained edge, 3–6° tilt, a 30 px drop shadow; the key
  line ≥ 40 px; marker strokes (#F5D90A, multiply, wobbly ends) wipe left to right line by line on the VO words.
- **Transitions.** Whip = one strip, directional blur on the mover, a light streak at peak, 12 f; tear = a jagged rip
  with a cream fibre rim, the old frame lifting on a growing shadow, 18–24 f; hits = a 1–2 f white flash with a bloom
  decaying over 8 f; light leak for memory or grief only; no crossfade exits except into and out of Veo footage mist.
- **Life on every frame.** Slow push on every still (≈4%/s), floating dust in dark scenes, embers on fire/war
  moments, light sweep across metallic type. No film grain (house rule).
