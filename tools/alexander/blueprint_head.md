# सिकंदर और भारत: the complete edit blueprint

This file is the whole plan for the NullDynasty long-form "सिकंदर और भारत" (Alexander and India): how every map was
made and graded, how the camera moves, how places are highlighted, how people, type, cards, Veo clips and transitions
are built, how the sound is mixed, and then all 82 scenes shot by shot with exact numbers. It is written so another
editor (a person, or an AI agent such as Antigravity) can open the project and carry on without asking.

Part 1 is the system: every rule and every number the edit uses. Part 2 is the scene-by-scene blueprint, generated from
the edit code itself (`tools/alexander/blueprint.py`), so it matches what renders. If the code and this file ever
disagree, the code wins: regenerate this file.

---

# Part 1: how the video is built

## 1. Start here (for the next editor)

**Repo.** `github.com/sameerpotdar120-afk/remotion-video-studio`, branch `ccr-38fc62dc-jjdmrk`. Remotion 4.0.523,
React 19.1, TypeScript 5.9, Node 22. Python 3 with numpy, scipy, pillow, shapely, pyshp, rembg, faster-whisper for the
tools. ffmpeg for audio.

**What is NOT in git** (the repo is public, so these stay out of it). Copy them into place before rendering:

| Folder | What | Where it came from |
|---|---|---|
| `public/alexander/img/` | the creator's GPT images (full plates) | the creator's Google Drive folder |
| `public/alexander/cut/` | cut-outs made from them (`cut/c/` = cropped to content) | made here: rembg, then `tools/alexander/cutmeta.py` |
| `public/alexander/veo/` | the creator's Veo clips V01–V32, star mark removed (`veo/orig/` = untouched originals) | the creator's Drive, then `tools/russia/destar.py` + `tools/alexander/deveo.py` |
| `public/alexander/audio/` | the creator's VO (`alexander_vo_x110.wav`), the mixes, `sfx/` | the creator; Sonniss GDC bundles on archive.org |

Everything else is in git: the map plates (`public/alexander/maps/*_geo.jpg`), fonts, the word timings, the code.

**Commands.**

```bash
npm i
npx remotion studio src/alexander/render.tsx                     # open the edit (composition AlexanderFull)
node tools/alexander/stills.mjs <out_dir> 0.5 512.3 640          # check stills at VO seconds (half size)
node tools/alexander/render_scenes.mjs <out_dir> 1 82            # the 4K render, one file per scene
node tools/alexander/cues.mjs && python3 tools/alexander/mix_full.py     # re-mix the sound after an edit change
node tools/alexander/cues.mjs && python3 tools/alexander/blueprint.py    # regenerate this file
python3 -I tools/alexander/build_maps.py <tile_cache> <ne_dir> <plate>   # rebuild one map plate
```

**Where things live.**

| Path | What |
|---|---|
| `src/alexander/render.tsx` | entry point: compositions `AlexanderIntro`, `AlexanderFull`, `MorphV06` … `MorphV32` |
| `src/alexander/Intro.tsx`, `ActA.tsx`–`ActE.tsx` | scenes 1–10 (VO 0–104.08 s) and the 1.5 s title beat |
| `src/alexander/full/Full.tsx` | the full timeline: intro, then chapters C01–C17 by VO start time |
| `src/alexander/full/C01.tsx` … `C17.tsx` | scenes 11–82, one chapter per file |
| `src/alexander/full/Morphs.tsx` | the 7 map frames that hand over to Veo morph clips |
| `src/alexander/full/T.ts` | `wt(scene, word, n)`: the VO time of a spoken word (every beat is keyed to a word) |
| `src/alexander/geo.ts`, `geo.json` | the map board, the camera maths, plate bounds, borders, rivers, places |
| `src/alexander/Map.tsx` | the satellite plates and the tilted board |
| `src/alexander/Doc.tsx` | camera keys, fills, routes, pins, MapCard (people), Shot (2.5D), Clip (Veo), atmosphere |
| `src/alexander/Shared.tsx` | Board2 (the graded board), wipeFill, conquest fill, India line, rivers, pins, labels, cards |
| `src/alexander/Nitish.tsx` | Nitish Rajput's edit grammar: camAt with whip easing, shakes, motion blur, flash, dip, whip, tear, Punch, Versus, SourceCard, Scrubber, Medal, Phalanx |
| `src/alexander/FX.tsx` | heavy 3D type, Slam, Line, Roll (odometer), Tape, Paper, marker strokes, Rip, Shake, Kick, Leak, embers |
| `src/alexander/Kit.tsx` | fonts, colours, easings |
| `public/alexander/scene_words.json` | the 82 scenes with every spoken word and its time |
| `public/alexander/prompts_gpt.md`, `prompts_veo.txt`, `prompts_veo_morphs.txt` | image and clip prompts (codes match Part 2) |
| `docs/HOUSE_STYLE.md`, `docs/refs/nitish_text_motion.md`, `docs/refs/nitish_rajput_edit_timing.md` | the style specs this edit follows |

## 2. Format and timeline

- Design frame **1920 × 1080**, rendered with `--scale=2` to **3840 × 2160 (4K)**, **30 fps**. Every pixel size in this
  file is a design pixel (double it for 4K).
- Length **38,363 frames = 21:18.8**.
- Two clocks:
  - **VO time** (`v`): seconds into the creator's VO file (`alexander_vo_x110.wav`, the original read sped up 1.10×).
    All code is written in VO time.
  - **Video time**: what the viewer sees. It equals VO time up to 1:07.5. There a **1.5 s title beat** holds the VO
    ("सिकंदर और भारत" in metal type over the Hindu Kush). After it, video time = VO time + 1.5 s.
  - Every timecode in Part 2 is video time. Frame number = video seconds × 30.
- Timing: every visual starts on a spoken word. `wt(22, 'Sarissa')` returns when "Sarissa" starts in scene 22, from
  `scene_words.json` (faster-whisper medium word times, aligned to the script by `tools/alexander/align.py`). To move a
  beat, change the word it is keyed to, not a number.
- Render: `render_scenes.mjs` renders scene n as frames [start of n, start of n+1 − 1], H.264 at 40 Mbit/s, AAC 320k,
  concurrency 3, files `alexander_4k_sceneNN.mp4`. Join them with ffmpeg concat (no re-encode).

## 3. The maps: where they come from

All map pictures are free, credited sources. Nothing from Google Earth, Google Maps or any app.

| Layer | Source | Licence / credit |
|---|---|---|
| Satellite | EOX **Sentinel-2 cloudless 2024**, Web Mercator tiles: `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg` | CC BY 4.0, "Sentinel-2 cloudless 2024 by EOX" on screen |
| Terrain relief | **AWS Terrain Tiles** (terrarium PNG): `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`; height = R·256 + G + B/256 − 32768 m | open data (SRTM/NASA on land, ETOPO1 at sea), credited |
| Today's borders | **Natural Earth 10m admin-0, India point-of-view edition** | public domain |
| Rivers | Natural Earth 10m river centrelines (Jhelum, Chenab, Ravi, Beas, Sutlej, Indus, Ganga, Yamuna, Son, Euphrates, Tigris); the Jhelum and the Granicus at battlefield scale were traced on our own plates | public domain |
| Ancient borders | Macedon 336 BC, the Achaemenid Empire 334 BC, Alexander's empire 323 BC, Porus's kingdom, the Nanda Empire, the Maurya Empire, Paropamisadae, Arachosia, the four successor kingdoms: hand-drawn envelopes following the standard historical atlases, cut to the coast with Natural Earth | ours; labelled "Ancient borders: illustration" in the credit |

The on-screen credit (bottom left, 13 px Montserrat, 62% white, on every map frame):
`Map: Sentinel-2 cloudless 2024 by EOX (CC BY 4.0) · Terrain: AWS/SRTM · Borders: Natural Earth (India POV) · Ancient borders: illustration`

### 3.1 How a plate is built (`tools/alexander/build_maps.py`, using `tools/build_ukweather_maps.py`)

1. Stitch the EOX tiles at the plate's satellite zoom over its lon/lat box (Web Mercator, EPSG:3857). Plates wider than
   8192 px are scaled down to 8192 (Lanczos).
2. Stitch the terrarium tiles at the DEM zoom over the same box and resize the heights to the satellite size (bicubic).
3. Land/sea mask: height > 0.5 m is land. Dark blue satellite pixels (b > r + 0.015, b ≥ g − 0.02, mean < 0.32) are
   forced to water (lakes, islands the coarse DEM misses); the water depth field is smoothed (Gaussian σ 10).
4. Relief on land: a **multi-directional hillshade** (light from 315°, 270° and 0°, altitude 45°, averaged so no slope
   goes flat black), vertical exaggeration `max(1, min(6, metres_per_px / 120))` (more on zoomed-out plates), blended
   onto the satellite in **soft light** with blend value `0.35 + 0.65 × hillshade`, × 0.9 + 0.05.
5. Sea: depth tint from shallow turquoise (0.20, 0.52, 0.58) through (0.06, 0.30, 0.43) to deep navy (0.02, 0.12, 0.24)
   on a log depth scale (0–6000 m), times a seabed hillshade (altitude 35°, 4× exaggeration), plus 12% of the
   satellite's own texture.
6. Grade baked into the plate: teal in the shadows, warm in the highlights, +15% vibrance (more on dull land). For this
   video the unsharp mask is replaced by a 0.5 px Gaussian blur (the edit sharpens through contrast instead).
7. Save `public/alexander/maps/<name>_geo.jpg` (JPEG q90) and its Mercator bounds into `src/alexander/geo.json`.
8. Seams: Sentinel-2 cloudless is a mosaic; a swath from another season can show as a lighter strip once the edit
   turns the map black and white. `DESEAM` lists a quad per plate; `deseam()` matches the strip's per-channel mean and
   spread to a ring of ground around it, feathered. Used on `magadha` (the strip south of Patna).

### 3.2 The plates (coarse to fine; later plates draw on top)

{{PLATES}}

"Native m/px" is the plate's own resolution in Mercator metres. A plate fades in as the camera closes in: opacity 0 when
the camera's m/px is 4× the plate's native, full at 2× (`Map.tsx`). The first plate (`home`) is always on. Every plate
after the first has a 10% feathered edge so plates never show a hard border. Where no plate covers the view, the
background is the sea colour `#0a0c0f`.

## 4. The map look (colour grade)

The house documentary map style (approved on Junagadh): **a black-and-white satellite map, dark and contrasty, and only
the highlights carry colour.**

| Step | Value | Where |
|---|---|---|
| Plate grade | CSS `filter: grayscale(1) contrast(1.38) brightness(0.8)` on all plates together | `Plates` in `Map.tsx` |
| Sea / empty | `#0a0c0f` | `SEA` |
| Highlights | colour laid on in an SVG layer with `mix-blend-mode: hard-light`, so the relief shows through the colour | `MapBoard` in `Doc.tsx` |
| Far edge (tilted board) | a dark band at the top, `rgba(14,18,24,0.96)` → 0 by 34% of the height; opacity `(tilt − 32) / 22` | `Shade` |
| Vignette | `radial-gradient(ellipse at 50% 55%, transparent 55%, rgba(0,0,0,0.62) 100%)` | `Shade` (v = 0.62 in Board2) |
| Focus pull (behind cards) | blur 5 px × focus and a `#050607` layer at 0.42 × focus | `Board2 focus` |
| Night (V21 crossing) | brightness −32%, saturation −35%, a `#1b2c58` multiply layer at 38% | `MapBoard night` |
| Motion blur | directional blur from the camera's own speed: 0.24 × px per frame along the move, plus a small zoom term, max 40 px | `Board2` + `MBlur` |
| Grain | none (creator's rule) | |

GPT pictures get their own light grade: people `contrast(1.06) saturate(0.92)`; 2.5D shots get a vignette
`rgba(10,6,2,0.6)` at the edge and an optional soft-light tint. Veo clips get a vignette `rgba(0,0,0,0.5)` and a 1.04×
scale (hides the edges) with a 3% push over the clip.

### 4.1 Colours (`COL` in `Kit.tsx`)

{{COLOURS}}

India's official boundary (Natural Earth India POV) is drawn on **every frame that shows the subcontinent**: white,
2.5 px, 55–60% opacity, often dashed `12 8` (`indiaLine`). Rivers are `#5BB8F0` (the Jhelum in its own scenes
`#7fd0ff`, up to 7 px), drawn on along their course.

## 5. The camera

### 5.1 The board

The map is a flat **board** 8400 × 3400 design px in Web Mercator, tilted back with CSS 3D (`perspective: 1700px`,
`rotateX(tilt)`, origin at the screen centre). The camera is `{x, y, mpp, tilt}`: the Mercator point at the centre of
the board, metres per board pixel (the zoom), and the tilt in degrees (0 = straight down).

- `proj(cam, x, y)` gives the screen position and scale of any map point, so anything that stands on the board
  (people, labels, tokens, fire) follows the board exactly.
- How much you see: about `1920 × mpp × cos(latitude)` metres across the centre of the frame. Part 2 gives this as
  "km across" for every key.

| m/px | Scale word in Part 2 | What you see |
|---|---|---|
| ≥ 2500 | the whole map | Greece to Bengal in one frame |
| 1500–2500 | continent | Persia, or north India |
| 500–1500 | country | Punjab, Anatolia, Egypt |
| 120–500 | regional | a valley, a city's region |
| 30–120 | close | a city, a battlefield |
| < 30 | battlefield close-up | a river bend, the Tyre causeway (down to 5 m/px) |

Tilt: wide views 14–28°, regional 28–36°, close 40–46°, dives and the title 48–54°. Tilting more as the camera comes
down gives the feeling of descending onto the ground.

### 5.2 Camera keys

Each scene's camera is a list of keys `[VO time, lon, lat, m/px, tilt, ease]` (`camAt` in `Nitish.tsx`); Part 2 prints
every key. Between keys:

- Zoom is interpolated on a **log scale** (so a 10× zoom feels even all the way).
- A big zoom keeps its target in view: zooming in by more than 2.5×, the end point drifts to the centre as the scale
  closes in on it; zooming out by more than 2.5×, the start point stays put until the wide view takes over. Without
  this the target swings off screen mid-move.
- The ease names the segment that **ends** at that key:

| Ease | Curve | Used for |
|---|---|---|
| `io` | cubic in-out | normal moves (1–3 s): flights between places, push-ins |
| `whip` | cubic Bézier (0.35, 0, 0.25, 1), Nitish's whip | fast jumps across the map (0.3–0.6 s), with motion blur |
| `out` | cubic out | the settle right after a whip |
| `lin` | linear | slow drifts and holds between moves |
| `hold` | a cut (jumps at the end) | landing exactly on a morph frame |

### 5.3 The board is never dead still (`live`)

- Drift: `x += sin(t × 0.37) × 5 px`, `y += cos(t × 0.29) × 3.5 px` (in board pixels, so it scales with the zoom).
- Impact shakes on big words (a battle, a death, a number): 14 px, decaying `exp(−9 t)`, over 0.45 s, at ~90 Hz.
  Listed per scene in the code as `SHAKES`; the whole frame can also shake (`Shake`, 14 px) with an exposure kick
  (`Kick`: one hot frame, then a warm bloom over 7 frames).

### 5.4 Typical moves

- **Flight**: `io` over 1–3 s from one place to the next, zooming out on the way if the places are far apart.
- **Whip**: 0.3–0.6 s `whip` to a new region, then a 1 s `out` settle and a `lin` drift.
- **Push-in**: a slow `lin` from one m/px to ~0.85× of it while the VO stays on a place.
- **Dive**: `io` down to close range with the tilt rising to 44–52°, ending under a picture or clip that rises out of
  that spot (section 8).

## 6. Highlights on the map

**Highlights lie flat on the map. They never lift, extrude, float, bob or drop a shadow** (creator: "highlighted
things can't float").

- **Fill** (`FillSpec`): the region's polygon in its colour, opacity usually 0.42–0.85, in the hard-light layer, plus a
  crisp white outline (3 px, 85% opacity × the fill's own fade).
- **Wipe-in** (`wipeFill`): the colour spreads from a centre point (the capital or the battle) as a growing circle,
  eased out over 0.7 s (default), radius up to 4,000 km. Part 2 lists every wipe with its colour, centre and duration.
- **Conquest fill** (`conquest`, Nitish's fill): pale (0.38) in 11 frames, outline draws in over the next 9, then solid
  (0.85) in 3 frames.
- **Hatch**: a 45° white hatch at 35% over a fill for "disputed / lost".
- **Groups**: an empire drawn across several eras fades as one layer, so overlaps never double up.
- **Routes and arrows**: Catmull-Rom curves through lon/lat points, drawn on over 12 frames (Nitish's arrow): a dark
  under-stroke (`#0B0D10`, width + 6 px, 60%) and the colour stroke on top, 7–12 px, often dashed `26 14`, with an
  arrowhead 3.4× the width.
- **Pins and labels**: an 18 px white dot with a 3 px ink ring that pops in (back easing); the Hindi name in Poppins
  800 with a hard 1-step shadow and a soft drop, an English line under it (Montserrat 700, 36% size), an optional gold
  year chip. Region labels lie on the map without a pin.
- **Tokens**: armies as code-drawn phalanx blocks (gold shields with a hedge of pikes), elephants as small white icons
  popping in a sequence, fire as a flickering orange bloom in screen blend lying on the board.

## 7. People (`MapCard`)

Anyone the VO names rises out of their place on the map. Veo never makes real people; they come only from the
creator's GPT images (a character reference image first, later images attach it).

- Head-and-shoulders cut-out (rembg isnet-general-use, cropped by `cutmeta.py`), its bottom fading into the map (mask:
  solid to 64% of the height, transparent at 97%).
- A dark halo behind it: `radial-gradient(closest-side, rgba(0,0,0,0.75), rgba(0,0,0,0.35) 64%, transparent)`.
- Rise: 0.7 s ease-out from 38% of its height lower, scale 1.08 → 1, then a slow 5% push over 6 s. Out: 0.4 s.
- Name box: white `#F7F7F2` with a coloured bar on top (the person's side: gold Macedon, red Persia, green Porus,
  saffron Maurya), Hindi name in Poppins 800 at 11% of the card height, English line in Montserrat 800 with 3 px
  tracking. It wipes open left → right over 8 frames, the name riding in 30 px, starting 0.3 s after the rise.
- "AI illustration" in small Montserrat under the name box (above it when the card stands low, so it never sits on
  the map credit).

## 8. Getting into and out of pictures: always through the map

No hard cuts to footage. Every GPT picture and every Veo clip enters from the map and leaves back into it, rotating
three moves (`frameT` in `Doc.tsx`):

1. **Pop-up** (`enter: 'popup'`, `exit: 'fold'`): the picture stands up out of its place on the board like a pop-up
   book page: from the anchor point, `rotateX` 88° → 0, scale 0.1 → 1, over 0.5 s (in-out). It folds back down into
   the same spot over 0.45 s on the way out. Sound: a page turn and a soft whoosh in, a paper slide out.
2. **Dive and dissolve** (`'dive'`): the camera dives into the place and the map melts into the picture through the
   scene's own element: smoke, snow, dust, fire or rain (`Smoke` fills the frame and clears, `Burst` throws particles
   off the map). The picture fades in from 1.12× over 0.3–0.5 s.
3. **Veo morph** (the biggest moments, 7 of them): the exact map frame (`Morphs.tsx`, k = 1) is Veo's first frame and
   the clip's first frame is Veo's last frame, so the map itself turns into the footage. The scene ends on the morph
   camera (`MORPH_CAM`) with a `hold` key so the frames match.

This video opens on the map too: frame 0 is the payoff picture (the Punjab, Alexander's gold stopping dead at the Beas,
Alexander already half-risen out of the map), not footage and not a title word.

Inside the map, Nitish's cuts (`Nitish.tsx`, frame counts at 30 fps): whip 12 f, dissolve 13 f, dip to black 8 f each
way, white flash 11 f (up 2, down 9), paper tear 25 f, rip 20 f, strobe (3 pages in 150 ms), Punch 28 f, card in 10 f,
arrow 12 f, grey-out 12 f. A light leak (warm blobs, screen blend) only for memory and grief.

## 9. 2.5D shots from GPT images (`Shot`)

A layered shot: a background plate and cut-out layers, each with a depth. Over the shot's life the camera pushes in
6% (`push`), trucks sideways (each layer moves `depth × truck` px, near layers more: parallax), and can rise. Near and
far layers can be blurred for depth of field. Atmosphere on top (`fx`): snow, dust, smoke, embers or rain, all drawn in
code (160 snow/rain particles, 100 dust/embers, 16 smoke puffs, × `fxAmt`). Words can stand in the shot
(`WorldTitle`): each word fades in from a 10 px blur over 0.22 s, 0.12 s apart, the English line 0.25 s later. While a
shot is on screen the "AI ILLUSTRATION" badge sits bottom right (`AiTag`: a dark pill, 24 px "AI").

## 10. Veo clips (`Clip`)

- The creator's Veo clips (V01–V32, 1280 × 720) play full frame through the map (section 8), muted (the mix adds the
  sound), scaled 1.04 + a 3% push, vignette on top, badge "AI VIDEO" bottom right.
- **No Veo/Gemini mark anywhere**: `tools/russia/destar.py` subtracts the sparkle (it is a fixed white overlay at ~30%,
  so the real picture comes back exactly: `(frame − a·255) / (1 − a)`), and `tools/alexander/deveo.py` removes the small
  "Veo" text the same way. Originals stay in `veo/orig/`.
- Veo never shows a real person's face (Alexander, Porus, Darius): only armies, places, objects, weather.
- The 7 morph clips (V06-M, V10-M, V12-M, V14-M, V21-M, V25-M, V32-M) are still to come from the creator. Until they
  arrive each chapter has `VxxM_READY = false` and dissolves into the plain clip instead. When they arrive: run destar
  on them, save as `public/alexander/veo/Vxx-M.mp4`, set the flag to `true`, and re-render scenes 22, 29, 34, 37, 50,
  56 and 80.

## 11. On-screen type and graphics

Spec: `docs/refs/nitish_text_motion.md`. Fonts (all OFL, in `public/alexander/fonts/`):

| Use | Font |
|---|---|
| Big display type, name boxes, labels (Hindi + Latin) | **Poppins** 600–900 |
| Numbers | **Anton** |
| Hindi labels (older parts) | Baloo 2 |
| Hindi proverb / title | Rozha One |
| Hindi quotes on source cards | Noto Serif Devanagari |
| English lines | Montserrat |
| Old English source lines | IM Fell English |
| Greek-world captions, the title's English line | Cinzel |

| Element | How it moves | Code |
|---|---|---|
| **Heavy type** | a vertical gradient face (white, gold, red, saffron, green, steel, gold metal, saffron metal) over a 3D extrude (depth 4.5% of the size, darkening), a deep soft shadow; optional light sweep | `Heavy` |
| **Slam** | lands in 5 f from 1.4× with a 14 px blur, 1 f overshoot, grows 2%/s while it holds, leaves in 4 f | `Slam` |
| **Line** (words on their VO times) | each word rises 40% of its size with a 42° rotateX and a blur, settling in 7 f; or slams | `Line`, `KWords`, `Words` |
| **Odometer number** | every digit rolls on its own strip with vertical motion blur, 2 f stagger, 0.6 s, lands and holds | `Roll`, `Count` |
| **Punch** | a number comes at the lens from deep behind, slams full frame, holds, then shrinks to where its picture takes over (28 f) | `Punch` |
| **Tape label** | a tilted (−3°) grey tape strip with torn ends wipes in over 8 f, the name riding with it | `Tape` |
| **Torn clipping** | cream/newsprint paper with a burnt edge and stains drops in over 8 f with a 1 f overshoot; red marker X or ring drawn on | `MiniCard`, `Paper`, `Stroke` |
| **Source card** | a torn, burnt-edged papyrus on a dark desk, pushing in; the key words get a yellow marker on their VO time | `SourceCard` |
| **Versus** | two halves crash in on a slanted seam of light (10 f), VS in steel with a kick, white name boxes, verdicts slam; out with an 8 f whip | `Versus` |
| **Scrubber** | a BC timeline along the bottom, ticks every 5 years, the marker rolls to the year (with a ticking clock) | `Scrubber` |
| **Medallion** | a round badge for a question or a person; can grey out or crack in two | `Medal`, `MedalImg` |
| **Stamp** | a GPT prop seal slams onto a point (6 f from 2.2×) | `Stamp` |

## 12. Sound (no music)

Creator's rule: **no background music**. The VO plus literal sound effects only: every sound is the thing the VO says
or the picture shows. Sources: Sonniss GDC game audio bundles 2015–2024 (royalty-free, archive.org) and one CC0
elephant from Wikimedia Commons; each file and its path is in `tools/alexander/sfx_sources.json`.

How the mix is made (`tools/alexander/mix_full.py`):

1. Scenes 1–10 use the intro's hand-placed cues (`mix_intro.py`).
2. From scene 11, `cues.mjs` reads every event out of the chapter code, and each kind gets the sound of what it is:

| On screen | Sound |
|---|---|
| Slam | a stamp hit (3 variations) + a soft whoosh 0.22 s before |
| Seal stamp | a loud stamp + a low stone hit |
| Tape label | a short tape rip |
| Person card / source card | a paper slide in, a paper flick out |
| Small card | a paper flick |
| Counter | a ticking clock + a tap when it lands |
| Scrubber | a ticking clock bed while it rolls |
| Pin | a small tap |
| Medallion | a stone tap |
| Versus | a sword clash |
| Flash | a whoosh into it |
| Army tokens | armour |
| Map fill wipe | a low, filtered whoosh |
| Pop-up picture | page turn + whoosh in, paper slide out |
| Dive into a clip | whoosh in, whoosh out |
| Veo morph | a big whoosh + a low boom |
| Kick (impact) | a low drum, only where nothing else lands within 0.15 s |

3. Each Veo clip and 2.5D shot gets the bed of what it shows (the fleet = waves, the storm at the Jhelum = rain, river,
   thunder; a shot with embers = fire), and the scene layer adds sounds the VO names where nothing on screen carries
   them (the Beas rain, the mutiny murmur, the fever's breathing).
4. Rules: the same sound twice within 80 ms keeps the louder; every sound is normalised to the same loudness, then
   mixed at 0.3 under the VO; beds duck 60% and hits 45% while the VO speaks (a 0.2 s moving average of the VO level);
   beds go silent in the VO's planned gaps.
5. Master: EBU R128 loudness normalisation to **−14 LUFS, true peak −1.5 dBFS** → `audio/full_mix.wav` (48 kHz).
   Measured: −14.1 LUFS, LRA 2.1.

## 13. House rules the edit must keep

- Copyright-free, credited sources only (section 3, section 12). No clips, music or pictures from reference videos.
- India's official boundary on every frame of the subcontinent.
- No Hindu–Muslim angle, no religious marks on people or places.
- Show India at its best within the facts (Porus, Chandragupta, Chanakya); no invented facts.
- AI material labelled: "AI illustration" (GPT images), "AI video" (Veo clips). No Veo/Gemini mark on any frame.
- No music, no film grain.
- Highlights lie flat on the map (section 6).
- Every way into footage goes through the map (section 8).
- 4K 30 fps for the final; deliver the 4K file only.
- Before any render, compare our frames with Nitish Rajput's at the same kind of moment and say honestly what is
  weaker (`docs/refs/nitish_text_motion.md` has the gap list). Map animation is already at his level: never lower it.

## 14. Known issues to fix or accept

- The 7 morph clips are missing (section 10).
- Veo clips are 720p, softer than the 4K map around them.
- V04 shows a modern road (cropped with an inset; still visible if you look).
- A faint Sentinel-2 mosaic seam on the Punjab plate around 11:00 (it can be fixed with a `DESEAM` entry like Magadha's).
- Chanakya's image (GPT 72) shows a shikha (a religious mark); it can be painted out.
- In the intro (scenes 9–10) Lysimachus's kingdom is drawn in Cassander's blue; from scene 74 on it has its own pink
  `#D0508C`. Make them match if you want one key for the four successors.
- The counters' digits are flat (no bevel or dark plate behind them), and the Plutarch clipping has no tilt, burnt
  edge or marker strokes yet: both are below Nitish's level.

---

# Part 2: scene by scene

How to read a scene:

- **VO** is the line as spoken.
- **Camera keys**: every key of the map camera, in order. *Video time*, the VO word it lands on, the centre point
  (lon, lat), m/px and how many km across the frame that is, the tilt, the ease of the move that ends there, the
  nearest named place, and the sharpest satellite plate under the camera at that moment.
- **Highlights**: every map fill in the scene, its colour, where its wipe starts from and how long it takes.
- **Lines on the map**: rivers, India's boundary, and routes/arrows drawn in the chapter.
- **Shots**: every event on screen in order: time, the VO word, what appears, how it moves in, and the sound the mix
  puts there.
- **Beds**: the ambient sounds under the scene.
- GPT image codes (P01, 59, A01 …) match `prompts_gpt.md` / `prompts_intro_gpt.md`; Veo codes (V01–V32) match
  `prompts_veo.txt`; morph codes (V06-M …) match `prompts_veo_morphs.txt` and the morph frame files.
