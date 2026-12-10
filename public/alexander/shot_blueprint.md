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

| Plate | Covers | Lon | Lat | Sat zoom | DEM zoom | Pixels | Native m/px (ground m/px) |
|---|---|---|---|---|---|---|---|
| `home` | Greece to the Ganga and all of India, Egypt to the Oxus | 10.0 to 112.0 | 0.0 to 50.0 | 6 | 4 | 4642 × 2635 | 2,446 (2,217) |
| `persia` | Issus, Gaugamela, Babylon, Persepolis | 34.0 to 66.0 | 24.0 to 41.0 | 7 | 5 | 2912 × 1847 | 1,223 (1,032) |
| `greece` | Pella, Macedonia, the Aegean | 19.0 to 30.0 | 35.5 to 43.0 | 8 | 6 | 2002 × 1766 | 612 (474) |
| `india` | the subcontinent's north, Kabul to Bengal | 60.0 to 92.0 | 18.0 to 38.0 | 7 | 5 | 2913 × 2078 | 1,223 (1,080) |
| `ganga` | the Ganga plain to Magadha (Pataliputra) | 76.0 to 89.5 | 22.0 to 30.5 | 8 | 6 | 2458 × 1728 | 611 (548) |
| `indus` | down the Indus to Multan (the Malli) | 69.0 to 74.5 | 28.5 to 33.0 | 9 | 7 | 2003 × 1907 | 306 (263) |
| `hindukush` | the title's mountains | 66.5 to 74.0 | 33.5 to 37.5 | 9 | 7 | 2731 × 1790 | 306 (249) |
| `punjab` | the Jhelum, the Chenab, the Ravi, the Beas | 71.0 to 77.0 | 30.0 to 34.3 | 10 | 8 | 4369 × 3700 | 153 (129) |
| `anatolia` | the Hellespont to Issus; Ipsus | 25.5 to 37.0 | 35.5 to 42.0 | 8 | 6 | 2094 × 1519 | 611 (477) |
| `oxus` | Bactria and Sogdiana (Bactra, Samarkand) | 62.0 to 72.0 | 35.5 to 41.5 | 8 | 6 | 1820 × 1397 | 612 (479) |
| `hellespont` | the crossing and the Granicus | 25.9 to 27.8 | 39.7 to 40.7 | 10 | 8 | 1383 × 954 | 153 (117) |
| `pella` | Pella, the Macedonian plain | 21.6 to 23.4 | 40.2 to 41.2 | 10 | 8 | 1310 × 961 | 153 (116) |
| `ipsus` | Ipsus, 301 BC | 30.3 to 31.6 | 38.3 to 39.1 | 10 | 8 | 946 × 747 | 153 (119) |
| `swat` | Massaga and the Swat valley | 71.4 to 72.8 | 34.3 to 35.2 | 10 | 8 | 1019 × 797 | 153 (126) |
| `granicus` |  | 26.95 to 27.55 | 40.05 to 40.45 | 12 | 10 | 1747 × 1527 | 38 (29) |
| `issus` |  | 35.9 to 36.45 | 36.6 to 37.1 | 11 | 9 | 801 × 910 | 76 (61) |
| `gaugamela` |  | 42.9 to 43.9 | 36.25 to 36.9 | 11 | 9 | 1456 × 1179 | 76 (61) |
| `hydaspes` | the night crossing and the battle | 73.35 to 73.95 | 32.75 to 33.1 | 12 | 10 | 1748 × 1214 | 38 (32) |
| `egypt` | Egypt, Sinai and the Levant coast | 25.0 to 36.0 | 26.5 to 34.0 | 8 | 6 | 2003 × 1582 | 611 (528) |
| `delta` | the Nile delta (Memphis to Alexandria) | 29.0 to 32.6 | 29.9 to 31.7 | 10 | 8 | 2622 × 1526 | 153 (131) |
| `mesopotamia` | Babylon to Susa | 42.5 to 49.5 | 30.5 to 34.2 | 10 | 8 | 5097 × 3191 | 153 (129) |
| `fars` | Persepolis | 51.8 to 54.0 | 29.2 to 30.7 | 10 | 8 | 1602 × 1261 | 153 (132) |
| `levant` | the coast down to Tyre (the zoom in from the Euphrates) | 33.7 to 36.9 | 32.2 to 34.4 | 11 | 9 | 4661 × 3834 | 76 (64) |
| `tyre_mid` |  | 35.0 to 35.45 | 33.1 to 33.45 | 13 | 10 | 2621 × 2439 | 19 (16) |
| `tyre` |  | 35.13 to 35.3 | 33.22 to 33.33 | 14 | 11 | 1981 × 1533 | 10 (8) |
| `alexandria` |  | 29.7 to 30.15 | 31.0 to 31.35 | 11 | 9 | 655 × 596 | 76 (65) |
| `magadha` | the Ganga around Pataliputra at native 4K for the S79 zoom (mpp 320) | 82.0 to 88.5 | 23.8 to 27.4 | 10 | 8 | 4733 × 2907 | 153 (138) |
| `pataliputra` |  | 84.85 to 85.45 | 25.45 to 25.75 | 11 | 9 | 874 × 484 | 76 (69) |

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

| Name | Hex | Used for |
|---|---|---|
| gold | `#E8B43A` | Alexander, Macedon, the Greek army |
| persia | `#B3122E` | the Achaemenid (Persian) Empire, Darius |
| porus | `#1FA05A` | Porus's kingdom |
| nanda | `#B5561D` | the Nanda Empire |
| maurya | `#FF9933` | the Maurya Empire, Chandragupta |
| seleucus | `#7B55D6` | Seleucus's kingdom |
| ptolemy | `#1FA3A3` | Ptolemy's Egypt |
| cassander | `#3B6FD8` | Cassander's Macedon |
| lysimachus | `#D0508C` | Lysimachus's Thrace |
| red | `#E23B3B` | danger, strike-throughs, marker strokes |
| white | `#F4F5F6` | type, outlines |
| ink | `#0B0D10` | outlines under type and routes |
| river | `#5BB8F0` | rivers |
| paper | `#EFE3C6` | paper cards |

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

## The 7 Veo morphs (map → footage), still to come

Each morph needs two images in Veo's "Frames to video": the FIRST frame is our map (rendered from `MorphVxx` in `render.tsx`), the LAST frame is the first frame of the clip it turns into. File names match `prompts_veo_morphs.txt`.

| Morph | Scene | Time in video | Map camera (lon, lat, m/px, tilt) | Where | FIRST frame (our map) | LAST frame (clip's first frame) |
|---|---|---|---|---|---|---|
| V06-M | 22 | 4:51.5 | 22.45, 40.68, 70, 44 | the Macedonian plain below Pella | `V06-M_1_FIRST_frame.png` | `V06-M_2_LAST_frame.png` |
| V10-M | 29 | 6:19.3 | 27.215, 40.215, 26, 46 | the Granicus at Biga | `V10-M_1_FIRST_frame.png` | `V10-M_2_LAST_frame.png` |
| V12-M | 34 | 7:46.0 | 35.205, 33.271, 5, 44 | Tyre: the isthmus that was Alexander's causeway | `V12-M_1_FIRST_frame.png` | `V12-M_2_LAST_frame.png` |
| V14-M | 37 | 8:25.7 | 43.42, 36.56, 55, 46 | the plain of Gaugamela | `V14-M_1_FIRST_frame.png` | `V14-M_2_LAST_frame.png` |
| V21-M | 50 | 12:10.9 | 73.75, 33.0, 28, 44 | the Jhelum upstream of the camp, at night | `V21-M_1_FIRST_frame.png` | `V21-M_2_LAST_frame.png` |
| V25-M | 56 | 13:25.1 | 73.725, 32.866, 14, 24 | the battlefield on the east bank, almost top-down | `V25-M_1_FIRST_frame.png` | `V25-M_2_LAST_frame.png` |
| V32-M | 80 | 20:39.4 | 33.2, 38.6, 900, 36 | Anatolia, Ipsus on the left | `V32-M_1_FIRST_frame.png` | `V32-M_2_LAST_frame.png` |

## Preview

### Scene 1 · 0:00.0–0:11.6 (11.6 s) · Jo jeeta wahi Sikandar, par Bharat me hausla toota

**VO:** आपने सुना है, जो जीता वही सिकंदर। पर भारत में सिर्फ़ एक लड़ाई के बाद उसकी सेना का हौसला टूट गया। और ये बात कोई भारतीय नहीं, ख़ुद Greek लेखक लिखते हैं।

**Code:** `src/alexander/ActA.tsx`, scenes 1–1 · fills: Alexander's gains in the Punjab (Macedon gold #E8B43A); Porus's kingdom (Porus green #1FA05A); India (official boundary) (white) · rivers drawn: Jhelum, Chenab, Ravi, Beas, Sutlej, Indus · India's official boundary drawn

_The approved intro plan (`intro_test_plan.md`) for this scene:_

| Time | Words | On screen | In / out | Sound |
|---|---|---|---|---|
| 0:00.0 | आपने सुना है | **Frame 0:** MAP, the Punjab between the Jhelum and the Beas. Alexander's gold FlatHL stops dead at the Beas; Porus's land is green east of the Jhelum; gold army tokens stand at the Beas with spears lowered toward Alexander. A01 Alexander is already half-risen out of the map. Slow push-in. | cold open | river; low wind |
| 0:01.2 | जो जीता वही सिकंदर | The proverb lands word by word (1.22 / 1.42 / 2.02 / 2.26) in white serif, centre; "सिकंदर" gold. | type 6 f per word | a soft paper slap per word |
| 0:03.1 | पर भारत में | Whip out to India: the official outline flashes white on "भारत" (3.28). | whip 12 f | whoosh |
| 0:04.4 | एक लड़ाई | A crossed-swords pin (G03) stamps onto the Jhelum. | 6 f scale-in | sword clash, short |
| 0:05.8 | सेना का हौसला टूट गया | Push into the gold token block at the Beas; on "हौसला" (6.32) the word types over it, and on "टूट गया" (6.76) the word cracks and falls apart while the tokens' gold cracks into grey shards. | hard cut to the crack | shield crack (wood + bronze) |
| 0:07.7 | और ये बात कोई भारतीय नहीं | Two small cards slide in: "भारतीय लेखक" gets a red ✕ on "नहीं" (9.06). | card wipe 10 f | stamp |
| 0:09.6 | ख़ुद Greek लेखक लिखते हैं | Paper tear into the source card on G01 papyrus: "Plutarch, Life of Alexander 62" (written ~420 years later), with the line "इस लड़ाई ने मक़दूनियों का हौसला तोड़ दिया" highlighting word by word from 10.32. | tear 25 f | ink scratch; papyrus rustle |

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 0:00.0 | आपने | 74.750, 31.850 | 265 | 432 | 36° | start | the Beas camp | punjab |
| 0:03.1 | भारत | 74.750, 31.850 | 232 | 378 | 38° | lin | the Beas camp | punjab |
| 0:03.5 | भारत | 80.000, 23.000 | 3300 | 5,832 | 14° | whip | the whole map | india (fading in, 65%) |
| 0:05.5 | उसकी | 79.600, 23.400 | 3050 | 5,374 | 14° | lin | the whole map | india (fading in, 75%) |
| 0:05.8 | सेना | 74.950, 31.500 | 160 | 262 | 44° | whip | the Beas camp | punjab |
| 0:06.8 | टूट | 74.950, 31.500 | 132 | 216 | 46° | lin | the Beas camp | punjab |
| 0:06.8 | टूट | 74.950, 31.470 | 92 | 151 | 48° | hold | the Beas camp | punjab |

**Assets:** G03 (crossed swords)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 0:01.2 | जो | Words land one by one: "जो जीता वही सिकंदर" | word by word | paper flick |
| 0:03.3 | भारत | Big type: "भारत INDIA" | slam (5 f from 1.4x) | whoosh |
| 0:04.4 | एक | Stamp: G03 (crossed swords) | stamp (6 f from 2.2x) | sword clash, swords |
| 0:04.6 | लड़ाई | Tape label: एक लड़ाई (JHELUM · 326 BC) | tape wipe (8 f) | sword clash, swords |
| 0:05.9 | सेना | Pin: मक़दूनिया की सेना (ALEXANDER'S ARMY) | pop | whoosh |
| 0:06.3 | हौसला | Words land one by one: "हौसला" | word by word |  |
| 0:06.8 | टूट | Big type: "टूट गया" | slam (5 f from 1.4x) | wood crack, crack |
| 0:07.7 | और | Card: भारतीय लेखक (AN INDIAN WRITER) | drops in (8 f) | paper slide |
| 0:08.3 | कोई | Card: Greek लेखक (A GREEK WRITER) | drops in (8 f) | paper slide |
| 0:09.7 | ख़ुद | Source card (torn paper, quote highlights word by word) | push-in, words marked | paper rip, thud |

**Beds:** river, wind

### Scene 2 · 0:11.6–0:22.7 (11.1 s) · Darius do baar bhaaga, Porus aakhir tak nahi

**VO:** Persia का शहंशाह Darius, सिकंदर के सामने से दो बार भागा। पर Jhelum के किनारे एक भारतीय राजा खड़ा था, जो आख़िर तक नहीं भागा। नाम था, Porus।

**Code:** `src/alexander/ActB.tsx`, scenes 2–3 · fills: the Persian Empire (Persian red #B3122E); Porus's kingdom (Porus green #1FA05A) · rivers drawn: Jhelum, Chenab, Indus, Ravi, Euphrates, Tigris · India's official boundary drawn · 2 route/arrow curves

_The approved intro plan (`intro_test_plan.md`) for this scene:_

| Time | Words | On screen | In / out | Sound |
|---|---|---|---|---|
| 0:11.6 | Persia का शहंशाह Darius | Whip west to Persia: crimson FlatHL; D01 Darius rises at Persepolis with his name box `दारा / Darius III`. | whip 12 f, then a 1 s move | chariot wheels, distant |
| 0:14.6 | दो बार भागा | Two crimson dashed flight arrows draw away from Issus and Gaugamela (14.64 / 14.98); a "×2" chip on "भागा" (15.16). | arrow 12 f each | two horse gallops fading |
| 0:15.6 | पर Jhelum के किनारे | Big move east (1 s) down to the Jhelum; map → satellite swap in 4 f mid-zoom; the river traces blue (16.10). | big move | the river comes up |
| 0:17.3 | एक भारतीय राजा … नहीं भागा | Porus's land fills green (pale → outline → solid, 11/20/23 f). On "नहीं भागा" (19.86) a versus card splits the frame: D01 "भागा ×2" in red against P01's silhouette "डटा रहा" in green. | card 10 f | one deep drum on "नहीं" |
| 0:20.3 | (gap) / नाम था, Porus | A 0.4 s sound gap, then P01 Porus rises out of his land (MapPerson, 16 f), and his name box `पोरस / Porus` lands on 21.58. | rise 16 f | elephant trumpet far off on the name |

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 0:11.6 | हैं। | 51.500, 31.200 | 1650 | 2,710 | 28° | start | Persepolis | persia |
| 0:11.6 | Persia | 74.950, 31.470 | 80 | 131 | 48° | lin | the Beas camp | punjab |
| 0:12.9 | Darius, | 46.500, 33.000 | 1420 | 2,287 | 30° | out | Susa | persia |
| 0:15.6 | पर | 46.000, 33.200 | 1330 | 2,137 | 30° | lin | Babylon | persia |
| 0:16.6 | के | 73.680, 32.700 | 205 | 331 | 40° | io | the Jhelum (Hydaspes) | punjab |
| 0:20.3 | भागा। | 73.620, 32.620 | 180 | 291 | 42° | lin | Porus's kingdom | punjab |
| 0:22.6 | Porus। | 73.600, 32.620 | 168 | 272 | 42° | lin | Porus's kingdom | punjab |

**Assets:** D01 (Darius III), P01 (Porus)

**Highlights:** 0:11.8 Highlight: the Persian Empire in Persian red #B3122E, wipes in from around Persepolis (52.9, 29.9) over 0.75 s; 0:17.3 Highlight: Porus's kingdom in Porus green #1FA05A: conquest fill (pale 11 f, outline 9 f, solid 3 f)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 0:11.7 | Persia | Year scrubber (340 to 300 BC) | marker rolls | whoosh |
| 0:11.8 | Persia | Highlight: the Persian Empire in Persian red #B3122E, wipes in from around Persepolis (52.9, 29.9) over 0.75 s | wipe from centre | whoosh |
| 0:12.0 | का | Map label: फ़ारस (PERSIA · ACHAEMENID EMPIRE) | fade + scale 0.9 to 1 |  |
| 0:12.6 | Darius, | Person rises from the map: दारा (DARIUS III) [GPT D01 (Darius III)] | rises out of the map (0.7 s) |  |
| 0:14.5 | दो | Pin: Issus | pop | gallop |
| 0:14.6 | दो | Route / arrow drawn on: from around Issus (36.2, 36.85) toward Gaugamela (40.2, 34.8) | draws on (12 f) | gallop |
| 0:14.8 | बार | Pin: Gaugamela | pop | gallop |
| 0:15.0 | बार | Route / arrow drawn on: from around Gaugamela (43.45, 36.57) toward Susa (48.4, 34.8) | draws on (12 f) | gallop |
| 0:16.3 | Jhelum | Map label: झेलम नदी (JHELUM · HYDASPES) | fade + scale 0.9 to 1 |  |
| 0:17.3 | एक | Highlight: Porus's kingdom in Porus green #1FA05A: conquest fill (pale 11 f, outline 9 f, solid 3 f) | pale, outline, solid |  |
| 0:18.0 | राजा | Map label: एक भारतीय राजा (AN INDIAN KING) | fade + scale 0.9 to 1 |  |
| 0:19.9 | नहीं | Versus card | halves crash in (10 f) | big drum |
| 0:20.9 | था, | Person rises from the map: पोरस (PORUS · PAURAVA KING) [GPT P01 (Porus)] | rises out of the map (0.7 s) |  |

**Beds:** gallop, river

### Scene 3 · 0:22.7–0:28.7 (6.0 s) · Porus ke 200 haathi, ghode nadi paar karne ko taiyaar nahi

**VO:** Porus के दो सौ हाथी, जिनके सामने सिकंदर के घोड़े नदी पार करने को तैयार ही नहीं थे।

_The approved intro plan (`intro_test_plan.md`) for this scene:_

| Time | Words | On screen | In / out | Sound |
|---|---|---|---|---|
| 0:22.7 | Porus के दो सौ हाथी | E01/E02 elephants step onto the east bank as tokens; PUNCH "200" (23.30) fills the frame and lands as a row of 200 elephant icons along the bank. | punch 28 f | elephant footfalls; one trumpet |
| 0:25.0 | सिकंदर के घोड़े नदी पार | Dive through river mist into V01 (horses refusing the water, elephants across); "AI video". | dive 10 f | rain; horses whinnying; trumpet |

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 0:24.9 | सिकंदर | 73.750, 32.800 | 128 | 207 | 46° | lin | the Jhelum (Hydaspes) | hydaspes (fading in, 33%) |
| 0:25.4 | के | 73.800, 32.850 | 80 | 129 | 52° | io | the Jhelum (Hydaspes) | hydaspes (fading in, 95%) |

**Assets:** V01 (horses refuse the river, Porus's elephants across it)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 0:24.2 | जिनके | Tape label: 200 हाथी (200 WAR ELEPHANTS · ARRIAN 5.15) | tape wipe (8 f) | stomp |
| 0:25.1 | सिकंदर | Veo clip V01: horses refuse the river, Porus's elephants across it (AI video) | in: dive · out: dive | whoosh |
| 0:25.5 | के | Tape label: झेलम, 326 ई.पू. (THE JHELUM · HYDASPES) | tape wipe (8 f) | whinny |

**Beds:** river, rain

### Scene 4 · 0:28.7–0:35.7 (7.0 s) · Qile ki deewar: Bharatiya teer kavach cheerkar

**VO:** भारत में ही एक क़िले की दीवार पर, एक भारतीय तीर सिकंदर का कवच चीरकर उसकी छाती में धँस गया।

**Code:** `src/alexander/ActC.tsx`, scenes 4–6 · fills: Alexander's gains in the Punjab (Macedon gold #E8B43A); the Nanda Empire (Nanda saffron-brown #B5561D) · rivers drawn: Indus, Jhelum, Chenab, Ravi, Beas, Sutlej, Ganges, Yamuna, Son · India's official boundary drawn

_The approved intro plan (`intro_test_plan.md`) for this scene:_

| Time | Words | On screen | In / out | Sound |
|---|---|---|---|---|
| 0:28.7 | भारत में ही एक क़िले की दीवार पर | Dive out through the mist (11 f) to the map; whip south down the Indus to the Malli fort pin; on "दीवार" (30.32) a pop of F01a with F01b Alexander on the wall top. | pop 20 f | dust; ladders knocking |
| 0:31.9 | एक भारतीय तीर | Strobe of three pages (150 ms): F01a wall → F01b leap → F01c arrow strike. | strobe | arrow whistle at 31.6 |
| 0:33.0 | कवच चीरकर … धँस गया | Hold on F01c, slow push; on "धँस" (34.82) a red pulse on the A01 medallion in the corner. | cut | one dull thud; a gap after "गया" |

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 0:28.7 | थे। | 73.750, 32.850 | 95 | 153 | 50° | start | the Jhelum (Hydaspes) | hydaspes (fading in, 76%) |
| 0:29.1 | में | 73.700, 32.750 | 150 | 242 | 42° | out | the Jhelum (Hydaspes) | punjab |
| 0:29.6 | एक | 71.550, 30.300 | 150 | 249 | 44° | whip | Multan | punjab |
| 0:30.3 | दीवार | 71.500, 30.220 | 118 | 196 | 48° | lin | Multan | punjab |
| 0:35.5 | गया। | 71.500, 30.220 | 116 | 192 | 48° | lin | Multan | punjab |

**Assets:** F01c (the arrow strikes), A01 (Alexander at 30, in India)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 0:29.5 | एक | Pin: मल्ली क़िला (MALLI FORT · MULTAN) | pop | whoosh |
| 0:30.3 | दीवार | 2.5D shot: layered image, dust | in: popup · out: cut | thud |
| 0:32.0 | तीर | 2.5D shot: F01c (the arrow strikes) | in: cut · out: fold | arrow |
| 0:33.0 | कवच | Medallion: A01 (Alexander at 30, in India) | pop |  |
| 0:33.0 | कवच | Words land one by one: "कवच चीरकर" | word by word |  |

**Beds:** debris

### Scene 5 · 0:35.7–0:43.3 (7.5 s) · Ganga ke paar Nanda sena, 6,000 haathi

**VO:** Ganga के उस पार, Nanda साम्राज्य की सेना, Greek लेखकों के मुताबिक़ छह हज़ार हाथियों के साथ इंतज़ार कर रही थी।

_The approved intro plan (`intro_test_plan.md`) for this scene:_

| Time | Words | On screen | In / out | Sound |
|---|---|---|---|---|
| 0:35.7 | Ganga के उस पार | Fold F01 back down into the map; a big move east across India's outline to the Ganga and Magadha; the Nanda region fills deep saffron-brown. | pop out 11 f, big move | wind over the plain |
| 0:40.2 | छह हज़ार हाथियों | PUNCH "6,000" fills the frame and lands as an elephant icon field over Magadha. | punch 28 f | a great drum line far off |
| 0:41.0 | हाथियों के साथ इंतज़ार | Dive through dawn dust into V02 (the Nanda army), 2 s; "AI video". | dive 10 f | hundreds of elephants; drums |

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 0:36.0 | के | 71.500, 30.220 | 130 | 216 | 46° | lin | Multan | punjab |
| 0:37.0 | Nanda | 83.200, 26.000 | 1050 | 1,812 | 30° | io | Ganga Plain | ganga |
| 0:40.1 | छह | 84.000, 25.700 | 900 | 1,557 | 32° | lin | Pataliputra | ganga |
| 0:41.3 | हाथियों | 85.000, 25.600 | 700 | 1,212 | 36° | lin | Pataliputra | ganga |
| 0:43.1 | थी। | 85.000, 25.600 | 690 | 1,195 | 36° | lin | Pataliputra | ganga |
| 0:43.2 | थी। | 75.000, 31.470 | 175 | 287 | 42° | hold | the Beas camp | punjab |

**Assets:** V02 (the Nanda army with its elephants)

**Highlights:** 0:36.9 Highlight: the Nanda Empire in Nanda saffron-brown #B5561D, wipes in from around Pataliputra (85.14, 25.6) over 0.8 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 0:35.9 | Ganga | Map label: गंगा (GANGA) | fade + scale 0.9 to 1 | whoosh |
| 0:36.9 | Nanda | Highlight: the Nanda Empire in Nanda saffron-brown #B5561D, wipes in from around Pataliputra (85.14, 25.6) over 0.8 s | wipe from centre |  |
| 0:37.0 | Nanda | Pin: पाटलिपुत्र (PATALIPUTRA · MAGADHA) | pop |  |
| 0:37.3 | Nanda | Map label: नंद साम्राज्य (NANDA EMPIRE) | fade + scale 0.9 to 1 |  |
| 0:41.0 | हाथियों | Tape label: 6,000 हाथी (PLUTARCH, LIFE OF ALEXANDER 62) | tape wipe (8 f) | drum, whoosh |
| 0:41.4 | हाथियों | Veo clip V02: the Nanda army with its elephants (AI video) | in: dive · out: dive | drum, whoosh, elephant trumpet |
| 0:41.5 | साथ | Tape label: नंद साम्राज्य की सेना (THE NANDA ARMY · MAGADHA) | tape wipe (8 f) | drum, whoosh, elephant trumpet |

**Beds:** wind, march

### Scene 6 · 0:43.3–0:50.9 (7.7 s) · Beas ke kinare sena: 'Bas. Ab aage nahi.'

**VO:** और Beas नदी के किनारे, दुनिया जीतने निकली सेना ने अपने ही राजा से कह दिया, बस। अब आगे नहीं।

_The approved intro plan (`intro_test_plan.md`) for this scene:_

| Time | Words | On screen | In / out | Sound |
|---|---|---|---|---|
| 0:43.3 | और Beas नदी के किनारे | Dive out through the dust to the Beas; the river traces (43.36). | dive out 11 f | rain starts |
| 0:45.9 | सेना ने अपने ही राजा से | Pop of B01 (B01a camp, B01b soldiers from behind, B01c Alexander facing them, rain layer in code); slow push past the soldiers toward him. | pop 20 f | heavy rain on canvas; mud |
| 0:48.4 | बस। | A 0.3 s gap, then the soldiers' pikes come down (B01b layer drops 6 px), and "बस।" punches in white. | cut | one spear-butt thump |
| 0:49.2 | अब आगे नहीं | V03 (rain on the camp, 1.5 s), then back out to the map: the gold arrow toward the Ganga snaps backward. | dissolve 13 f, dive out | rain; the snap |

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 0:45.9 | सेना | 75.000, 31.470 | 140 | 229 | 45° | lin | the Beas camp | punjab |
| 0:50.2 | नहीं। | 75.000, 31.470 | 138 | 226 | 45° | lin | the Beas camp | punjab |
| 0:50.3 | नहीं। | 79.500, 28.600 | 1000 | 1,686 | 28° | hold | Delhi | ganga |

**Assets:** V03 (rain on the camp at the Beas)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 0:43.5 | Beas | Map label: ब्यास नदी (BEAS · HYPHASIS) | fade + scale 0.9 to 1 |  |
| 0:44.9 | दुनिया | Pin: दुनिया जीतने निकली सेना (THE ARMY THAT SET OUT TO CONQUER THE WORLD) | pop |  |
| 0:45.9 | सेना | 2.5D shot: layered image, rain | in: popup · out: cut |  |
| 0:48.4 | बस। | Big type: "बस।" | slam (5 f from 1.4x) | thud, stomp |
| 0:49.2 | अब | Veo clip V03: rain on the camp at the Beas (AI video) | in: dive · out: dive |  |
| 0:49.2 | अब | Words land one by one: "अब आगे नहीं।" | word by word |  |
| 0:50.5 | नहीं। | Big type: "वापस" | slam (5 f from 1.4x) | whoosh, crack |

**Beds:** river, rain, march

### Scene 7 · 0:50.9–1:01.1 (10.1 s) · Seleucus-Chandragupta samjhauta: Kabul se Kandahar

**VO:** सिकंदर के मरने के बाद, उसके जनरल Seleucus को Chandragupta Maurya के साथ समझौता करना पड़ा, और Kabul से Kandahar तक के इलाक़े Maurya साम्राज्य को देने पड़े।

**Code:** `src/alexander/ActD.tsx`, scenes 7–8 · fills: the Nanda Empire (Nanda saffron-brown #B5561D); Alexander's empire (Macedon gold #E8B43A); Cassander's kingdom (Cassander blue #3B6FD8); Lysimachus's kingdom (Cassander blue #3B6FD8); Ptolemy's kingdom (Ptolemy teal #1FA3A3); Seleucus's kingdom (Seleucus violet #7B55D6); the Maurya Empire (Maurya saffron #FF9933); Paropamisadae (Kabul) (Maurya saffron #FF9933); Arachosia (Kandahar) (Maurya saffron #FF9933); the Persian Empire (Persian red #B3122E); India (official boundary) (white) · India's official boundary drawn

_The approved intro plan (`intro_test_plan.md`) for this scene:_

| Time | Words | On screen | In / out | Sound |
|---|---|---|---|---|
| 0:50.9 | सिकंदर के मरने के बाद | The scrubber runs 326 → 323; Alexander's medallion greys (12 f grey-out); the gold breaks into colours. | grey-out 12 f | stone grinding |
| 0:53.0 | Seleucus को Chandragupta Maurya | S01 Seleucus rises at Babylon, C01 Chandragupta rises at Pataliputra; versus card (53.0 / 53.8); scrubber `305 ई.पू.` | rise 16 f each | two drums |
| 0:55.2 | समझौता | G02 clay seal stamps the centre of the versus card. | 6 f | clay stamp |
| 0:56.7 | Kabul से Kandahar तक | The Maurya colour floods west across the Indus; then/now labels `Paropamisadae → आज Kabul` (56.72) and `Arachosia → आज Kandahar` (57.38). | wipe-in 20 f | a long low swell (rumble), no music |

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 0:50.9 | नहीं। | 79.500, 28.600 | 960 | 1,618 | 28° | lin | Delhi | ganga |
| 0:50.9 | नहीं। | 79.500, 28.600 | 960 | 1,618 | 28° | io | Delhi | ganga |
| 0:51.8 | के | 52.000, 32.500 | 3500 | 5,668 | 18° | io | the whole map | persia (fading in, 57%) |
| 0:52.8 | जनरल | 52.500, 32.300 | 3350 | 5,437 | 18° | lin | the whole map | persia (fading in, 63%) |
| 0:53.0 | Seleucus | 64.800, 36.000 | 3300 | 5,126 | 20° | io | the whole map | india (fading in, 65%) |
| 0:54.3 | Chandragupta | 64.800, 36.000 | 3200 | 4,971 | 20° | lin | the whole map | india (fading in, 69%) |
| 0:56.5 | और | 69.400, 31.400 | 1450 | 2,376 | 28° | hold | Multan | india |

**Assets:** A01 (Alexander at 30, in India), S01 (Seleucus at 55), C01 (Chandragupta at 37, emperor), G02 (clay seal)

**Highlights:** 0:56.7 Highlight: Paropamisadae (Kabul) in Maurya saffron #FF9933, wipes in from around Taxila (71.5, 33.6) over 0.7 s; 0:57.2 Highlight: Arachosia (Kandahar) in Maurya saffron #FF9933, wipes in from around Multan (70.8, 31) over 0.7 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 0:50.9 | सिकंदर | Year scrubber (340 to 300 BC) | marker rolls | crack, debris |
| 0:50.9 | सिकंदर | Medallion: A01 (Alexander at 30, in India) | pop | crack, debris |
| 0:53.0 | Seleucus | Person rises from the map: सेल्यूकस (SELEUCUS I) [GPT S01 (Seleucus at 55)] | rises out of the map (0.7 s) | big drum |
| 0:53.8 | Chandragupta | Person rises from the map: चंद्रगुप्त मौर्य (CHANDRAGUPTA MAURYA) [GPT C01 (Chandragupta at 37, emperor)] | rises out of the map (0.7 s) | big drum |
| 0:54.3 | Chandragupta | Versus card | halves crash in (10 f) | whoosh |
| 0:55.2 | समझौता | Stamp: G02 (clay seal) | stamp (6 f from 2.2x) | stamp hit, tap |
| 0:55.3 | समझौता | Big type: "समझौता" | slam (5 f from 1.4x) | stamp hit, tap |
| 0:56.7 | Kabul | Highlight: Paropamisadae (Kabul) in Maurya saffron #FF9933, wipes in from around Taxila (71.5, 33.6) over 0.7 s | wipe from centre |  |
| 0:56.7 | Kabul | Pin: Paropamisadae → आज Kabul (PAROPAMISADAE · TODAY KABUL) | pop |  |
| 0:56.8 | Kabul | Map label: सेल्यूकस का साम्राज्य (SELEUCID EMPIRE) | fade + scale 0.9 to 1 |  |
| 0:57.2 | से | Highlight: Arachosia (Kandahar) in Maurya saffron #FF9933, wipes in from around Multan (70.8, 31) over 0.7 s | wipe from centre |  |
| 0:57.4 | Kandahar | Pin: Arachosia → आज Kandahar (ARACHOSIA · TODAY KANDAHAR) | pop |  |
| 0:59.0 | Maurya | Map label: मौर्य साम्राज्य (MAURYA EMPIRE) | fade + scale 0.9 to 1 |  |

**Beds:** rumble

### Scene 8 · 1:01.1–1:09.2 (8.2 s) · To Sikandar Bharat se waapas kyon muda?

**VO:** तो जिस सिकंदर को दुनिया की सबसे बड़ी सल्तनत नहीं रोक पाई, उसे भारत में आकर वापस क्यों मुड़ना पड़ा?

_The approved intro plan (`intro_test_plan.md`) for this scene:_

| Time | Words | On screen | In / out | Sound |
|---|---|---|---|---|
| 1:01.1 | तो जिस सिकंदर को … | Slow pull-out to the whole empire: the gold from Greece to the Beas, India beyond; the question types on screen from 65.18 ("…वापस क्यों मुड़ना पड़ा?"). | slow | wind |
| 1:07.1 | (+1.5 s title beat) | Dip to black (8 f), then the title card "सिकंदर और भारत" over the B&W Hindu Kush with code snow, 1.2 s, then a dip. **The VO after this moves 1.5 s later in the edit.** | dip 8 f | Hindu Kush wind; one sword drawn |

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 1:01.1 | पड़े। | 70.000, 31.000 | 1320 | 2,172 | 28° | lin | Multan | india |
| 1:04.9 | पाई, | 57.000, 30.500 | 3600 | 5,956 | 18° | io | the whole map | persia (fading in, 53%) |
| 1:09.0 | पड़ा? | 57.000, 30.500 | 3480 | 5,757 | 18° | lin | the whole map | persia (fading in, 58%) |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 1:01.6 | सिकंदर | Map label: सिकंदर का साम्राज्य (ALEXANDER'S EMPIRE · 323 BC) | fade + scale 0.9 to 1 |  |
| 1:05.2 | उसे | Words land one by one: "उसे भारत में आकर" | word by word |  |
| 1:06.3 | वापस | Words land one by one: "वापस क्यों मुड़ना पड़ा?" | word by word |  |

**Beds:** wind, fire

## 1. जो जीता वही सिकंदर

### Scene 9 · 1:09.2–1:22.7 (13.5 s) · Jo jeeta wahi Sikandar: jeet ka doosra naam

**VO:** बचपन से हम एक बात सुनते आए हैं, जो जीता वही सिकंदर। मतलब सिकंदर का नाम ही जीत का दूसरा नाम बन गया। पर उसकी पूरी कहानी, ख़ासकर भारत वाला हिस्सा, बहुत कम लोग जानते हैं।

**Code:** `src/alexander/ActE.tsx`, scenes 9–10 · fills: India (official boundary) (white); Macedon (Macedon gold #E8B43A); the Persian Empire (Persian red #B3122E); Alexander's empire (Macedon gold #E8B43A); Cassander's kingdom (Cassander blue #3B6FD8); Lysimachus's kingdom (Cassander blue #3B6FD8); Ptolemy's kingdom (Ptolemy teal #1FA3A3); Seleucus's kingdom (Seleucus violet #7B55D6) · India's official boundary drawn

_The approved intro plan (`intro_test_plan.md`) for this scene:_

| Time | Words | On screen | In / out | Sound |
|---|---|---|---|---|
| 1:09.2 | बचपन से हम एक बात सुनते आए हैं | K01 notebook desk; "जो जीता वही सिकंदर" writes itself on the blank page in a schoolchild's pencil hand (70.28–71.60). | dissolve 13 f | pencil on paper |
| 1:14.0 | सिकंदर का नाम ही जीत का दूसरा नाम | Kinetic type "सिकंदर = जीत", the "=" landing on "दूसरा नाम" (74.98). | type | a single tap |
| 1:17.8 | पर उसकी पूरी कहानी, ख़ासकर भारत वाला हिस्सा | The notebook pulls back and lies on the map board (Nitish's pull-out onto the desk); the camera goes over its edge onto the map; India lifts in a white highlight on "भारत" (78.22). | pull-out 25 f | paper slide |
| 1:21.0 | बहुत कम लोग जानते हैं | Everything except India dims to 35%. | 12 f | a gap |

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 1:17.8 | पर | 78.000, 21.000 | 2700 | 4,840 | 34° | start | the whole map | india (fading in, 90%) |
| 1:19.4 | ख़ासकर | 80.000, 23.000 | 3300 | 5,832 | 16° | io | the whole map | india (fading in, 65%) |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| | | the camera move above carries the scene | | |

### Scene 10 · 1:22.7–1:45.6 (22.9 s) · Teen sawaal

**VO:** आज इस video में हम तीन सवालों के जवाब ढूँढेंगे। पहला, Macedonia जैसे छोटे से राज्य का राजा, दुनिया की सबसे बड़ी सल्तनत को ख़त्म कर कैसे पाया? दूसरा, भारत में आकर ऐसा क्या हुआ कि उसकी अपनी सेना ने आगे जाने से मना कर दिया? और तीसरा, उसके मरते ही उसकी सल्तनत बिखरी क्यों, और उसका फ़ायदा भारत में किसने उठाया?

_The approved intro plan (`intro_test_plan.md`) for this scene:_

| Time | Words | On screen | In / out | Sound |
|---|---|---|---|---|
| 1:22.7 | आज इस video में … तीन सवालों | Three empty medallion slots slide up into the bottom-left corner on "तीन" (82.44). | slide 10 f | three soft clicks |
| 1:25.9 | पहला, Macedonia … ख़त्म कर कैसे पाया? | Medallion 1 fills with G03 crossed swords. Tiny gold Macedonia (85.24) against crimson Persia, drawn to scale from our own polygons; on "ख़त्म" (89.84) the crimson cracks. | 1 s move | stamp; a crack |
| 1:33.1 | दूसरा, भारत में … मना कर दिया? | Medallion 2 fills with an E02 elephant. Whip to India (92.40); the Beas tokens lower their pikes again (96.66). | whip 12 f | stamp; spear thump |
| 1:39.4 | तीसरा, … बिखरी क्यों | Medallion 3, a crown, splits on "बिखरी" (100.52) while the gold empire breaks into three colours. | 12 f | stone crack |
| 1:42.9 | और उसका फ़ायदा भारत में किसने उठाया? | A dark silhouette of C01 rises at Pataliputra with a "?"; the three medallions dock and stay. Hold, then on into chapter 2. | rise 16 f | one deep drum |

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 1:25.9 | पहला, | 80.000, 23.200 | 3200 | 5,647 | 16° | lin | the whole map | india (fading in, 69%) |
| 1:26.9 | Macedonia | 37.500, 36.000 | 2150 | 3,340 | 22° | io | Issus | persia |
| 1:33.4 | दूसरा, | 38.500, 35.800 | 2000 | 3,114 | 22° | lin | Issus | persia |
| 1:33.8 | भारत | 74.900, 31.550 | 235 | 385 | 40° | whip | the Beas camp | punjab |
| 1:39.2 | और | 74.900, 31.550 | 205 | 335 | 42° | lin | the Beas camp | punjab |
| 1:40.1 | उसके | 52.000, 32.500 | 3500 | 5,668 | 18° | io | the whole map | persia (fading in, 57%) |
| 1:42.9 | और | 52.500, 32.300 | 3350 | 5,437 | 18° | lin | the whole map | persia (fading in, 63%) |
| 1:43.8 | भारत | 80.500, 25.200 | 1350 | 2,345 | 28° | io | Ganga Plain | ganga (fading in, 90%) |

**Highlights:** 1:26.7 Highlight: Macedon in Macedon gold #E8B43A, wipes in from around Pella (22.5, 40.8) over 0.4 s; 1:29.5 Highlight: the Persian Empire in Persian red #B3122E, wipes in from around Persepolis (52.9, 29.9) over 0.8 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 1:23.9 | तीन | Big type: "3 सवाल" | slam (5 f from 1.4x) | stamp hit |
| 1:26.7 | Macedonia | Highlight: Macedon in Macedon gold #E8B43A, wipes in from around Pella (22.5, 40.8) over 0.4 s | wipe from centre | whoosh |
| 1:26.9 | Macedonia | Map label: मक़दूनिया (MACEDON · A SMALL KINGDOM) | fade + scale 0.9 to 1 |  |
| 1:29.5 | दुनिया | Highlight: the Persian Empire in Persian red #B3122E, wipes in from around Persepolis (52.9, 29.9) over 0.8 s | wipe from centre |  |
| 1:29.6 | दुनिया | Map label: दुनिया की सबसे बड़ी सल्तनत (THE ACHAEMENID EMPIRE) | fade + scale 0.9 to 1 |  |
| 1:34.0 | भारत | Map label: ब्यास, 326 ई.पू. (THE BEAS · 326 BC) | fade + scale 0.9 to 1 | whoosh |
| 1:43.9 | भारत | Map label: भारत (INDIA) | fade + scale 0.9 to 1 |  |
| 1:44.7 | किसने | Big type: "?" | slam (5 f from 1.4x) |  |

**Beds:** wind

### Scene 11 · 1:45.6–2:01.2 (15.6 s) · Record Greek-Roman lekhakon ka; woh bhi Porus ki taareef karein

**VO:** और एक बात पहले ही साफ़ कर दूँ। इस कहानी का जो लिखा हुआ record आज बचा है, वो ज़्यादातर Greek और Roman लेखकों का है, जो सिकंदर की तारीफ़ में लिखते थे। तो जहाँ ये लोग भी Porus की तारीफ़ करें, वहाँ आप समझ जाइए कि बात कितनी बड़ी थी।

**Code:** `src/alexander/full/C01.tsx`, scenes 11–12 · fills: India (official boundary) (white) · India's official boundary drawn

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 1:45.6 | उठाया? | 80.600, 25.300 | 1250 | 2,170 | 30° | start | Ganga Plain | ganga (fading in, 98%) |
| 1:47.0 | कर | 80.600, 25.300 | 1250 | 2,170 | 30° | lin | Ganga Plain | ganga (fading in, 98%) |
| 1:47.0 | कर | 79.500, 25.800 | 1350 | 2,334 | 30° | lin | Ganga Plain | ganga (fading in, 90%) |
| 1:47.9 | कहानी | 25.500, 38.900 | 1400 | 2,092 | 28° | whip | Hellespont | anatolia (fading in, 85%) |
| 1:56.4 | Porus | 26.000, 39.000 | 1320 | 1,970 | 28° | lin | Hellespont | anatolia (fading in, 92%) |

**Assets:** P01 (Porus)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 1:45.7 | एक | Words land one by one: "एक बात साफ़" | word by word |  |
| 1:49.0 | record | Tape label: लिखा हुआ record (WHAT SURVIVES IN WRITING) | tape wipe (8 f) | tape rip |
| 1:51.2 | Greek | Pin: Greece (GREEK WRITERS) | pop | tap |
| 1:51.8 | Roman | Pin: Rome (ROMAN WRITERS) | pop | tap |
| 1:54.0 | तारीफ़ | Big type: "सिकंदर की तारीफ़" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 1:55.7 | ये | Words land one by one: "वो भी" | word by word |  |
| 1:56.2 | Porus | Person rises from the map: पोरस (PORUS · PAURAVA KING) [GPT P01 (Porus)] | rises out of the map (0.7 s) |  |
| 1:56.3 | Porus | Words land one by one: "Porus की तारीफ़" | word by word |  |
| 1:58.9 | बात | Words land one by one: "बात कितनी बड़ी" | word by word |  |

### Scene 12 · 2:01.2–2:14.6 (13.4 s) · Agli baar yaad rahega; har saal isa poorv

**VO:** और यक़ीन मानिए, अगली बार जब कोई कहेगा जो जीता वही सिकंदर, तो आपको पता होगा कि भारत में actually क्या हुआ था। यहाँ हर साल ईसा पूर्व है, यानी कहानी जितनी आगे बढ़ेगी, साल की गिनती उतनी कम होती जाएगी।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 2:01.5 | अगली | 78.000, 23.000 | 3300 | 5,832 | 16° | whip | the whole map | india (fading in, 65%) |
| 2:12.9 | गिनती | 78.500, 23.400 | 3150 | 5,551 | 17° | lin | the whole map | india (fading in, 71%) |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 2:03.1 | जो | Words land one by one: "जो जीता वही सिकंदर" | word by word |  |
| 2:07.4 | क्या | Big type: "भारत में actually क्या हुआ?" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 2:09.0 | साल | Year scrubber (360 to 320 BC) | marker rolls | tape rip |
| 2:09.4 | ईसा | Tape label: ई.पू. = ईसा पूर्व (BC · BEFORE CHRIST) | tape wipe (8 f) | tape rip |

**Beds:** ticking counter

## 2. Map primer

### Scene 13 · 2:14.6–2:28.2 (13.6 s) · Map dekhiye: Greece aur Macedonia

**VO:** इस पूरे game को समझने के लिए हमें थोड़ा पीछे जाना पड़ेगा। उससे पहले ये map ध्यान से देख लीजिए। ये है Greece। इसके ऊपर ये छोटा सा पहाड़ी इलाक़ा है Macedonia, आज के Greece का उत्तरी हिस्सा।

**Code:** `src/alexander/full/C02.tsx`, scenes 13–16 · fills: Greece (Greek blue #3D7DD8); Macedon (Macedon gold #E8B43A); the Persian Empire (Persian red #B3122E); today's Pakistan (white) · rivers drawn: Indus · India's official boundary drawn · 3 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 2:14.6 | जाएगी। | 78.600, 23.500 | 3100 | 5,458 | 17° | lin | the whole map | india (fading in, 73%) |
| 2:14.6 | जाएगी। | 78.600, 23.500 | 3100 | 5,458 | 17° | io | the whole map | india (fading in, 73%) |
| 2:17.6 | जाना | 77.500, 24.000 | 3500 | 6,139 | 15° | io | the whole map | india (fading in, 57%) |
| 2:19.6 | map | 77.200, 24.100 | 3550 | 6,222 | 15° | lin | the whole map | india (fading in, 55%) |
| 2:19.9 | ध्यान | 50.000, 33.000 | 3600 | 5,797 | 20° | whip | the whole map | persia (fading in, 53%) |
| 2:21.4 | ये | 49.000, 33.300 | 3500 | 5,617 | 20° | lin | the whole map | persia (fading in, 57%) |
| 2:22.2 | Greece। | 23.300, 38.900 | 1050 | 1,569 | 30° | io | Chaeronea | greece |
| 2:24.9 | है | 22.800, 39.900 | 820 | 1,208 | 32° | io | Pella | greece |

**Highlights:** 2:21.8 Highlight: Greece in Greek blue #3D7DD8, wipes in from around Athens (23.73, 37.98) over 0.6 s; 2:25.0 Highlight: Macedon in Macedon gold #E8B43A, wipes in from around Pella (22.5, 40.8) over 0.5 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 2:16.9 | थोड़ा | Words land one by one: "थोड़ा पीछे" | word by word |  |
| 2:16.9 | थोड़ा | Year scrubber (500 to 320 BC) | marker rolls |  |
| 2:20.0 | ध्यान | Tape label: Map ध्यान से देखिए (THE STAGE · c. 500 BC) | tape wipe (8 f) | tape rip |
| 2:21.8 | Greece। | Highlight: Greece in Greek blue #3D7DD8, wipes in from around Athens (23.73, 37.98) over 0.6 s | wipe from centre | whoosh |
| 2:21.8 | Greece। | Map label: Greece (यूनान · GREEK CITY-STATES) | fade + scale 0.9 to 1 | whoosh |
| 2:23.5 | छोटा | Tape label: छोटा · पहाड़ी (SMALL · HILLY) | tape wipe (8 f) | tape rip |
| 2:25.0 | Macedonia, | Highlight: Macedon in Macedon gold #E8B43A, wipes in from around Pella (22.5, 40.8) over 0.5 s | wipe from centre | whoosh |
| 2:25.1 | Macedonia, | Map label: Macedonia (मकदूनिया) | fade + scale 0.9 to 1 | whoosh |
| 2:26.2 | के | Tape label: आज: उत्तरी Greece (TODAY: NORTHERN GREECE) | tape wipe (8 f) | tape rip |

**Beds:** ticking counter

### Scene 14 · 2:28.2–2:44.2 (16.0 s) · Persian Empire: Egypt se Sindhu tak

**VO:** अब इसके right side में देखिए। ये पूरा लाल इलाक़ा, Egypt से लेकर सिंधु नदी तक, ये है Persian Empire। उस time की दुनिया की सबसे बड़ी सल्तनत। अगर आप इस map को ध्यान से देखोगे, तो आज के Pakistan का बड़ा हिस्सा भी इसके अंदर आता था।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 2:28.6 | right | 23.000, 39.800 | 800 | 1,180 | 32° | lin | Pella | greece |
| 2:29.2 | देखिए। | 48.000, 31.500 | 3450 | 5,648 | 22° | whip | the whole map | persia (fading in, 59%) |
| 2:34.1 | Persian | 48.200, 31.400 | 3300 | 5,408 | 22° | lin | the whole map | persia (fading in, 65%) |
| 2:39.0 | map | 49.000, 31.000 | 3200 | 5,266 | 22° | lin | the whole map | persia (fading in, 69%) |
| 2:41.0 | Pakistan | 68.500, 29.800 | 1550 | 2,582 | 26° | io | Multan | india |
| 2:44.1 | था। | 67.800, 29.900 | 1500 | 2,497 | 26° | lin | Kandahar | india |

**Highlights:** 2:30.5 Highlight: the Persian Empire in Persian red #B3122E, wipes in from around Persepolis (52.9, 29.9) over 0.9 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 2:30.5 | लाल | Highlight: the Persian Empire in Persian red #B3122E, wipes in from around Persepolis (52.9, 29.9) over 0.9 s | wipe from centre | whoosh |
| 2:31.5 | Egypt | Pin: Egypt (मिस्र) | pop | tap |
| 2:32.4 | सिंधु | Pin: सिंधु नदी (INDUS) | pop | tap |
| 2:34.1 | Persian | Map label: Persian Empire (ACHAEMENID PERSIA · c. 500 BC) | fade + scale 0.9 to 1 |  |
| 2:36.5 | सबसे | Big type: "दुनिया की सबसे बड़ी सल्तनत" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 2:41.2 | Pakistan | Map label: आज का Pakistan (TODAY'S BORDER) | fade + scale 0.9 to 1 |  |
| 2:41.9 | बड़ा | Big type: "बड़ा हिस्सा अंदर" | slam (5 f from 1.4x) | whoosh, stamp hit |

### Scene 15 · 2:44.2–3:07.9 (23.8 s) · Shahenshah, Satrap aur 2,700 km ki Royal Road

**VO:** Persia का राजा कहलाता था शहंशाह, यानी राजाओं का राजा। और जैसे Mughal बादशाह के नीचे हर सूबे पर एक सूबेदार होता था, ठीक उसी तरीके से Persia में हर प्रांत पर एक Satrap होता था। और इन सबको जोड़ती थी करीब सत्ताईस सौ किलोमीटर लंबी Royal Road। पैदल तीन महीने का ये रास्ता, शाही हरकारे घोड़े बदल-बदलकर करीब एक हफ़्ते में पूरा कर लेते थे।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 2:45.1 | कहलाता | 53.000, 30.600 | 1600 | 2,644 | 26° | io | Persepolis | persia |
| 2:48.8 | Mughal | 52.800, 30.700 | 1550 | 2,559 | 26° | lin | Persepolis | persia |
| 2:55.8 | Satrap | 31.000, 38.700 | 1100 | 1,648 | 30° | io | Ipsus | anatolia |
| 2:57.7 | जोड़ती | 31.400, 38.500 | 1080 | 1,623 | 30° | lin | Ipsus | anatolia |
| 2:58.9 | करीब | 38.600, 35.200 | 1650 | 2,589 | 24° | io | Issus | persia |
| 3:07.8 | थे। | 38.500, 35.250 | 1620 | 2,540 | 24° | lin | Issus | persia |

**Assets:** D01 (Darius III), 01 (a Persian satrap (provincial governor))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 2:45.6 | शहंशाह, | Person rises from the map: शहंशाह (SHAHANSHAH · KING OF KINGS) [GPT D01 (Darius III)] | rises out of the map (0.7 s) |  |
| 2:47.0 | राजाओं | Words land one by one: "राजाओं का राजा" | word by word |  |
| 2:49.3 | बादशाह | Tape label: बादशाह (EMPEROR) | tape wipe (8 f) | tape rip |
| 2:51.4 | सूबेदार | Tape label: सूबेदार (GOVERNOR OF A SUBAH) | tape wipe (8 f) | tape rip |
| 2:53.8 | Persia | Tape label: शहंशाह (KING OF KINGS) | tape wipe (8 f) | tape rip |
| 2:55.7 | Satrap | Tape label: Satrap (क्षत्रप · GOVERNOR OF A PROVINCE) | tape wipe (8 f) | tape rip |
| 2:56.3 | होता | Person rises from the map: Satrap (SATRAP · LYDIA (SARDIS)) [GPT 01 (a Persian satrap (provincial governor))] | rises out of the map (0.7 s) |  |
| 3:00.3 | Royal | Map label: Royal Road (शाही राजमार्ग · SARDIS → SUSA) | fade + scale 0.9 to 1 |  |

**Beds:** gallop

### Scene 16 · 3:07.9–3:20.0 (12.0 s) · 150 saal pehle Athens jala: badle ka bahana

**VO:** अब ये बात याद रखिए। सिकंदर से करीब डेढ़ सौ साल पहले, Persia की सेना Greece में घुसकर Athens को जला चुकी थी। यही बदला आगे चलकर सिकंदर का सबसे बड़ा बहाना बनता है।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 3:09.2 | रखिए। | 25.400, 39.300 | 720 | 1,070 | 30° | io | Hellespont | greece |
| 3:13.9 | Athens | 25.200, 39.200 | 700 | 1,042 | 30° | lin | Hellespont | greece |
| 3:14.5 | को | 23.730, 37.980 | 240 | 363 | 42° | io | Athens | greece |
| 3:16.6 | आगे | 23.730, 37.980 | 230 | 348 | 42° | lin | Athens | greece |
| 3:17.7 | सिकंदर | 22.600, 40.300 | 900 | 1,318 | 30° | io | Pella | greece |

**Assets:** 02 (Athens burns, 480 BC), 03 (Persian soldiers with torches (foreground layer))

**Highlights:** 3:19.5 Highlight: Macedon in Macedon gold #E8B43A, wipes in from around Pella (22.5, 40.8) over 0.1 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 3:08.6 | याद | Tape label: ये बात याद रखिए (REMEMBER THIS) | tape wipe (8 f) | tape rip |
| 3:10.5 | डेढ़ | Year scrubber (500 to 340 BC) | marker rolls | whoosh, stamp hit |
| 3:10.6 | डेढ़ | Big type: "~150 साल पहले" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 3:11.9 | Persia | Pin: Persia (SARDIS) | pop | tap |
| 3:12.9 | Greece | Pin: Athens (एथेंस) | pop | tap |
| 3:14.3 | Athens | 2.5D shot: 02 (Athens burns, 480 BC) + 03 (Persian soldiers with torches (foreground layer)), embers | in: popup · out: fold | whoosh, page turn |
| 3:16.1 | बदला | Words land one by one: "बदला" | word by word | paper slide |
| 3:17.3 | सिकंदर | Tape label: सिकंदर का सबसे बड़ा (ALEXANDER'S BIGGEST EXCUSE) | tape wipe (8 f) | tape rip |
| 3:17.7 | सिकंदर | Pin: Pella (MACEDON'S CAPITAL) | pop | tap |
| 3:18.6 | बड़ा | Words land one by one: "→" | word by word |  |
| 3:18.9 | बहाना | Words land one by one: "बहाना" | word by word |  |
| 3:19.5 | है। | Highlight: Macedon in Macedon gold #E8B43A, wipes in from around Pella (22.5, 40.8) over 0.1 s | wipe from centre | whoosh |

**Beds:** ticking counter, fire

## 3. Pella का लड़का

### Scene 17 · 3:20.0–3:35.4 (15.4 s) · 356 BC, Pella: Alexandros ka janm

**VO:** तो देखिए, ये है Macedonia की राजधानी Pella। और यहाँ, तीन सौ छप्पन ईसा पूर्व की गर्मियों में, राजा Philip दूसरे के घर एक लड़के का जन्म होता है। नाम रखा जाता है Alexandros। वही, जिसे हम भारत में सिकंदर कहते हैं।

**Code:** `src/alexander/full/C03.tsx`, scenes 17–20 · fills: Macedon (Macedon gold #E8B43A) · rivers drawn: Jhelum · India's official boundary drawn · 1 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 3:20.0 | है। | 22.550, 40.500 | 820 | 1,197 | 32° | lin | Pella | greece |
| 3:20.0 | है। | 22.550, 40.500 | 820 | 1,197 | 32° | io | Pella | greece |
| 3:22.3 | राजधानी | 22.540, 40.620 | 700 | 1,020 | 34° | io | Pella | greece |
| 3:23.2 | और | 22.520, 40.760 | 230 | 334 | 44° | io | Pella | pella |
| 3:27.1 | Philip | 22.520, 40.710 | 260 | 378 | 42° | lin | Pella | pella |
| 3:33.9 | में | 22.520, 40.710 | 280 | 408 | 40° | lin | Pella | pella |

**Assets:** 05 (Pella, capital of Macedon, 356 BC (plate)), 04 (Philip II at 27 (portrait card))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 3:20.0 | देखिए, | Pin: Pella (MACEDON'S CAPITAL) | pop | tap |
| 3:23.1 | Pella। | 2.5D shot: 05 (Pella, capital of Macedon, 356 BC (plate)), dust | in: popup · out: fold | whoosh, page turn |
| 3:24.1 | तीन | Year scrubber (360 to 320 BC) | marker rolls |  |
| 3:26.7 | राजा | Person rises from the map: फ़िलिप द्वितीय (PHILIP II · KING OF MACEDON) [GPT 04 (Philip II at 27 (portrait card))] | rises out of the map (0.7 s) | paper slide |
| 3:28.5 | लड़के | Big type: "एक लड़के का जन्म" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 3:34.1 | सिकंदर | Words land one by one: "सिकंदर" | word by word |  |

**Beds:** wind, ticking counter

### Scene 18 · 3:35.4–3:50.4 (15.1 s) · 13 saal ke Sikandar ke guru Aristotle

**VO:** तेरह साल के सिकंदर को पढ़ाने के लिए Philip बुलाता है Aristotle को, उस time के Greece के सबसे बड़े दार्शनिक को। आज के हिसाब से समझिए, जैसे किसी राजकुमार को दुनिया की सबसे बड़ी university का सबसे बड़ा professor घर आकर पढ़ाए।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 3:37.3 | लिए | 22.300, 40.660 | 300 | 437 | 40° | io | Pella | pella |
| 3:38.7 | Aristotle | 22.100, 40.610 | 220 | 321 | 44° | io | Macedonia | pella |

**Assets:** 06 (Aristotle (portrait card)), 07 (Mieza, the school in the grove (plate)), 08 (Aristotle teaching the boy Alexander (hero layer))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 3:35.4 | तेरह | Big type: "13 साल का सिकंदर" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 3:37.5 | Philip | Pin: Mieza (ARISTOTLE'S SCHOOL) | pop | tap |
| 3:38.3 | Aristotle | Person rises from the map: अरस्तू (ARISTOTLE · PHILOSOPHER) [GPT 06 (Aristotle (portrait card))] | rises out of the map (0.7 s) |  |
| 3:41.7 | दार्शनिक | Tape label: Greece के सबसे बड़े दार्शनिक (GREECE'S GREATEST PHILOSOPHER) | tape wipe (8 f) | tape rip |
| 3:42.4 | आज | 2.5D shot: 07 (Mieza, the school in the grove (plate)) + 08 (Aristotle teaching the boy Alexander (hero layer)), dust | in: popup · out: fold | whoosh, page turn |
| 3:46.9 | university | Tape label: दुनिया की सबसे बड़ी university (THE WORLD'S BEST UNIVERSITY) | tape wipe (8 f) | tape rip |
| 3:48.6 | professor | Tape label: …का सबसे बड़ा professor (ITS BEST PROFESSOR) | tape wipe (8 f) | tape rip, whoosh |
| 3:49.1 | घर | Big type: "घर आकर" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** wind

### Scene 19 · 3:50.4–4:15.1 (24.6 s) · Bucephalus: 'Macedonia tere liye chhota hai'

**VO:** Plutarch एक मज़ेदार किस्सा लिखते हैं। Philip के पास एक घोड़ा लाया जाता है, Bucephalus। इतना जंगली कि कोई उस पर बैठ ही नहीं पाता। छोटा सिकंदर देखता है कि घोड़ा अपनी ही परछाईं से डर रहा है। वो उसका मुँह सूरज की तरफ़ घुमाता है, और उसे साध लेता है। Philip की आँखों में आँसू आ जाते हैं, और वो कहता है, बेटा, अपने लायक कोई राज्य ढूँढ, Macedonia तेरे लिए छोटा है।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 3:50.6 | Plutarch | 22.100, 40.610 | 230 | 335 | 44° | lin | Macedonia | pella |
| 3:53.6 | घोड़ा | 22.470, 40.730 | 240 | 349 | 44° | io | Pella | pella |
| 4:12.7 | Macedonia | 22.520, 40.710 | 260 | 378 | 42° | lin | Pella | pella |
| 4:13.7 | तेरे | 23.000, 40.500 | 1400 | 2,044 | 28° | io | Pella | greece (fading in, 86%) |

**Assets:** 09 (the horse field outside Pella (plate)), 12 (Philip moved to tears (portrait card))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 3:50.4 | Plutarch | Card: Plutarch (LIFE OF ALEXANDER · CH. 6) | drops in (8 f) | paper flick |
| 3:51.1 | मज़ेदार | Tape label: एक मज़ेदार किस्सा (A STORY) | tape wipe (8 f) | tape rip |
| 3:53.8 | घोड़ा | 2.5D shot: 09 (the horse field outside Pella (plate)), dust | in: popup · out: fold | whoosh, page turn |
| 3:56.3 | जंगली | Big type: "इतना जंगली" | slam (5 f from 1.4x) | whoosh, whinny, stamp hit |
| 4:01.5 | परछाईं | Tape label: अपनी ही परछाईं से डर (AFRAID OF ITS OWN SHADOW) | tape wipe (8 f) | tape rip |
| 4:03.7 | सूरज | Tape label: मुँह सूरज की तरफ़ (FACE TO THE SUN · SHADOW BEHIND) | tape wipe (8 f) | tape rip |
| 4:05.6 | साध | Big type: "साध लिया" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 4:06.8 | Philip | Person rises from the map: फ़िलिप (PHILIP II · MOVED TO TEARS) [GPT 12 (Philip moved to tears (portrait card))] | rises out of the map (0.7 s) | paper slide |
| 4:10.0 | बेटा, | Words land one by one: "बेटा, अपने लायक कोई राज्य ढूँढ," | word by word (0.2 s each) |  |
| 4:12.8 | Macedonia | Words land one by one: "Macedonia तेरे लिए छोटा है" | word by word (0.2 s each) |  |

**Beds:** wind, gallop

### Scene 20 · 4:15.1–4:24.0 (9.0 s) · Yahi ghoda Jhelum tak pahunchega

**VO:** उस time किसी ने नहीं सोचा था कि ये घोड़ा एक दिन हज़ारों किलोमीटर चलकर भारत की Jhelum नदी तक पहुँचेगा, और वहीं दम तोड़ेगा।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 4:17.1 | ये | 36.000, 34.000 | 2900 | 4,616 | 16° | io | the whole map | persia (fading in, 81%) |
| 4:20.5 | की | 67.000, 32.500 | 2300 | 3,724 | 20° | io | Kandahar | india |
| 4:21.8 | पहुँचेगा, | 73.720, 32.930 | 900 | 1,450 | 30° | io | the Jhelum (Hydaspes) | indus (fading in, 53%) |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 4:18.3 | हज़ारों | Tape label: हज़ारों किलोमीटर (PELLA → THE JHELUM) | tape wipe (8 f) | tape rip |
| 4:20.8 | Jhelum | Pin: Jhelum नदी (HYDASPES · 326 BC) | pop | whinny, tap |

## 4. Philip की मशीन

### Scene 21 · 4:24.0–4:36.2 (12.2 s) · Philip ki sena: saal bhar taiyaar, machine jaisi

**VO:** अब बात उस चीज़ की, जिसके बिना सिकंदर कुछ भी नहीं था। Philip की सेना। Philip ने Macedonia में ऐसी सेना बनाई, जो पूरे साल तैयार रहती थी, और जिसकी training किसी मशीन जैसी थी।

**Code:** `src/alexander/full/C04.tsx`, scenes 21–24 · rivers drawn: Jhelum · India's official boundary drawn

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 4:24.0 | तोड़ेगा। | 73.720, 32.930 | 860 | 1,386 | 31° | lin | the Jhelum (Hydaspes) | indus (fading in, 59%) |
| 4:24.0 | तोड़ेगा। | 73.720, 32.930 | 860 | 1,386 | 31° | io | the Jhelum (Hydaspes) | indus (fading in, 59%) |
| 4:27.7 | था। | 73.420, 33.130 | 1000 | 1,608 | 30° | lin | the Jhelum (Hydaspes) | india |
| 4:28.2 | Philip | 22.600, 40.600 | 420 | 612 | 38° | whip | Pella | pella (fading in, 63%) |
| 4:34.2 | training | 22.500, 40.640 | 300 | 437 | 40° | lin | Pella | pella |

**Assets:** V05 (the Macedonian infantry drill at dawn)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 4:25.6 | जिसके | Tape label: जिसके बिना… (WITHOUT WHICH…) | tape wipe (8 f) | tape rip |
| 4:26.8 | कुछ | Big type: "सिकंदर कुछ भी नहीं" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 4:27.9 | Philip | Words land one by one: "Philip की सेना" | word by word |  |
| 4:29.8 | Macedonia | Pin: Pella (MACEDON) | pop | tap |
| 4:31.9 | पूरे | Tape label: पूरे साल तैयार (A FULL-TIME ARMY) | tape wipe (8 f) | tape rip |
| 4:34.2 | training | Veo clip V05: the Macedonian infantry drill at dawn (AI video) | in: dive · out: dive |  |
| 4:35.1 | मशीन | Big type: "मशीन जैसी training" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** march, armor

### Scene 22 · 4:36.2–4:54.3 (18.1 s) · Phalanx: 16 kataarein, 6 m ka Sarissa

**VO:** इसकी सबसे बड़ी ताक़त थी Phalanx। इसे ऐसे समझिए। सैनिकों की सोलह कतारें, कंधे से कंधा मिलाकर। और हर सैनिक के हाथ में करीब छह मीटर लंबा भाला, Sarissa। यानी एक दो-मंज़िला मकान जितना लंबा। सामने से देखो, तो भालों की एक चलती हुई दीवार।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 4:38.6 | Phalanx। | 22.500, 40.640 | 300 | 437 | 40° | hold | Pella | pella |
| 4:40.8 | सोलह | 22.450, 40.680 | 70 | 102 | 44° | io | Pella | pella |

**Assets:** V06 (the phalanx advances: a moving wall of pikes), V06-M

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 4:40.9 | सोलह | Tape label: 16 कतारें (16 ROWS DEEP) | tape wipe (8 f) | tape rip |
| 4:42.0 | कंधे | Tape label: कंधे से कंधा (SHOULDER TO SHOULDER) | tape wipe (8 f) | tape rip |
| 4:51.5 | देखो, | Veo clip V06: the phalanx advances: a moving wall of pikes (AI video) | in: dive · out: dive | low boom |
| 4:51.5 | देखो, | Veo MORPH V06-M: the map dives and turns into clip V06 (the phalanx advances: a moving wall of pikes) | Veo morph | low boom |
| 4:53.2 | चलती | Big type: "भालों की चलती दीवार" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** march, armor, stomp

### Scene 23 · 4:54.3–5:07.8 (13.5 s) · Nihaai aur hathoda: Phalanx + Companions

**VO:** Phalanx दुश्मन को सामने से रोककर रखती, और उसी वक़्त भारी घुड़सवार सेना, जिन्हें Companions कहते थे, साइड से हमला करती। जैसे लोहार निहाई पर लोहा रखकर ऊपर से हथौड़ा मारता है, ठीक उसी तरीके से।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 4:56.2 | से | 22.450, 40.680 | 70 | 102 | 44° | hold | Pella | pella |
| 4:56.7 | रखती, | 22.450, 40.660 | 95 | 138 | 26° | io | Pella | pella |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 4:56.0 | से | Tape label: सामने से रोककर (PINNED FROM THE FRONT) | tape wipe (8 f) | whoosh, tape rip, armor |
| 4:56.2 | से | Army tokens | pop | whoosh, tape rip, armor |
| 5:02.8 | लोहार | Tape label: लोहार: निहाई + हथौड़ा (ANVIL AND HAMMER) | tape wipe (8 f) | tape rip |
| 5:03.4 | निहाई | Tape label: निहाई = Phalanx (HOLDS THE FRONT) | tape wipe (8 f) | tape rip |
| 5:05.2 | हथौड़ा | Tape label: हथौड़ा = Companions (HITS THE FLANK) | tape wipe (8 f) | tape rip, big drum |

**Beds:** march, stomp

### Scene 24 · 5:07.8–5:21.6 (13.8 s) · Jeet ki pehli wajah; Bharat me kuch naya milega

**VO:** ये बात मैं आपको इसलिए बता रहा हूँ, क्योंकि यही सेना सिकंदर की जीत की पहली वजह बनती है। और यही Phalanx आगे चलकर, भारत में, पहली बार एक ऐसी चीज़ से टकराएगी, जो उसने कभी देखी ही नहीं थी।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 5:07.9 | बात | 22.450, 40.660 | 100 | 146 | 26° | lin | Pella | pella |
| 5:15.6 | चलकर, | 23.000, 40.000 | 1200 | 1,765 | 28° | io | Pella | greece |
| 5:16.2 | में, | 73.000, 32.600 | 1300 | 2,103 | 28° | whip | Porus's kingdom | india |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 5:10.3 | यही | Words land one by one: "यही सेना" | word by word |  |
| 5:15.8 | भारत | Army tokens | pop | armor |
| 5:15.8 | भारत | Words land one by one: "भारत में" | word by word | armor |
| 5:19.8 | कभी | Big type: "जो उसने कभी देखी ही नहीं थी" | slam (5 f from 1.4x) | whoosh, stamp hit |

## 5. 20 साल का राजा

### Scene 25 · 5:21.6–5:33.5 (12.0 s) · 338 BC Chaeronea: 18 saal ka Sikandar

**VO:** तीन सौ अड़तीस ईसा पूर्व आया। Chaeronea की लड़ाई में Philip, Athens और Thebes को हरा देता है। और घुड़सवार सेना के एक हिस्से की कमान किसके हाथ में थी? अठारह साल के सिकंदर के।

**Code:** `src/alexander/full/C05.tsx`, scenes 25–27 · fills: Macedon (Macedon gold #E8B43A) · India's official boundary drawn · 1 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 5:21.6 | थी। | 73.400, 32.800 | 1050 | 1,695 | 30° | lin | the Jhelum (Hydaspes) | indus (fading in, 28%) |
| 5:21.6 | थी। | 73.400, 32.800 | 1050 | 1,695 | 30° | io | the Jhelum (Hydaspes) | indus (fading in, 28%) |
| 5:22.1 | अड़तीस | 23.200, 38.700 | 480 | 719 | 34° | whip | Chaeronea | greece |
| 5:23.8 | Chaeronea | 23.150, 38.550 | 380 | 571 | 36° | io | Chaeronea | greece |
| 5:27.9 | घुड़सवार | 23.100, 38.550 | 360 | 541 | 36° | lin | Chaeronea | greece |
| 5:31.2 | अठारह | 22.940, 38.490 | 300 | 451 | 38° | io | Chaeronea | greece |

**Assets:** V07 (the cavalry charge at Chaeronea), 17 (Alexander at 18 leads the charge at Chaeronea (cut-out))

**Highlights:** 5:21.7 Highlight: Macedon in Macedon gold #E8B43A, wipes in from around Pella (22.5, 40.8) over 0.5 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 5:21.6 | तीन | Year scrubber (345 to 325 BC) | marker rolls | whoosh |
| 5:21.7 | तीन | Highlight: Macedon in Macedon gold #E8B43A, wipes in from around Pella (22.5, 40.8) over 0.5 s | wipe from centre | whoosh |
| 5:23.6 | Chaeronea | Pin: Chaeronea (338 BC) | pop | tap |
| 5:25.0 | Philip, | Army tokens | pop | armor |
| 5:25.5 | Athens | Pin: Athens | pop | tap, armor |
| 5:25.5 | Athens | Army tokens | pop | tap, armor |
| 5:26.2 | Thebes | Pin: Thebes | pop | tap, whoosh |
| 5:26.8 | हरा | Big type: "Philip जीता" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 5:27.9 | घुड़सवार | Veo clip V07: the cavalry charge at Chaeronea (AI video) | in: dive · out: dive |  |
| 5:30.1 | किसके | Big type: "कमान किसके हाथ में?" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 5:31.2 | अठारह | Person rises from the map: सिकंदर (AGE 18 · CHAERONEA) [GPT 17 (Alexander at 18 leads the charge at Chaeronea (cut-out))] | rises out of the map (0.7 s) | whoosh |

**Beds:** ticking counter, gallop, battle cry, battle

### Scene 26 · 5:33.5–5:45.1 (11.6 s) · 336 BC: Philip ka qatl, 20 saal ka raja

**VO:** फिर तीन सौ छत्तीस ईसा पूर्व। Philip अपनी बेटी की शादी के जश्न में है, और उसका अपना ही अंगरक्षक उसे चाकू मार देता है। बीस साल का सिकंदर Macedonia का राजा बन जाता है।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 5:34.5 | छत्तीस | 22.370, 40.430 | 320 | 468 | 40° | io | Pella | pella (fading in, 95%) |
| 5:40.8 | देता | 22.370, 40.430 | 300 | 438 | 40° | lin | Pella | pella |

**Assets:** 18 (the theatre of Aegae at dawn, 336 BC (plate)), 19 (Philip walks into the theatre (hero layer)), 20 (the bodyguard's hand and dagger (foreground layer)), A01 (Alexander at 30, in India)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 5:35.4 | पूर्व। | Pin: Aegae (MACEDON'S OLD CAPITAL) | pop | tap, whoosh, page turn |
| 5:35.7 | Philip | 2.5D shot: 18 (the theatre of Aegae at dawn, 336 BC (plate)) + 19 (Philip walks into the theatre (hero layer)) + 20 (the bodyguard's hand and dagger (foreground layer)), dust | in: popup · out: fold | tap, whoosh, page turn |
| 5:37.0 | शादी | Tape label: बेटी की शादी का जश्न (A WEDDING FEAST) | tape wipe (8 f) | tape rip |
| 5:39.3 | अंगरक्षक | Tape label: अपना ही अंगरक्षक (HIS OWN BODYGUARD) | tape wipe (8 f) | tape rip |
| 5:40.3 | चाकू | White flash | 11 f | whoosh, blade, thud |
| 5:41.5 | बीस | Person rises from the map: सिकंदर (KING OF MACEDON · AGE 20) [GPT A01 (Alexander at 30, in India)] | rises out of the map (0.7 s) | paper slide |

**Beds:** wind

### Scene 27 · 5:45.1–6:01.0 (15.9 s) · Thebes mitti me: 6,000 mare, 30,000 ghulaam

**VO:** पड़ोसियों को लगा, इतना जवान राजा कमज़ोर होगा। Thebes शहर बग़ावत कर देता है। और सिकंदर क्या करता है? Thebes को मिट्टी में मिला देता है। Greek लेखकों के मुताबिक़ छह हज़ार लोग मारे गए, तीस हज़ार को ग़ुलाम बनाकर बेच दिया गया। message साफ़ था।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 5:45.7 | लगा, | 23.000, 39.300 | 900 | 1,337 | 30° | io | Chaeronea | greece |
| 5:48.5 | शहर | 23.000, 39.200 | 850 | 1,265 | 30° | lin | Chaeronea | greece |
| 5:51.9 | को | 23.100, 38.900 | 650 | 971 | 32° | io | Chaeronea | greece |
| 5:59.3 | गया। | 23.100, 38.900 | 620 | 926 | 32° | lin | Chaeronea | greece |

**Assets:** V08 (Thebes in ruins at dusk)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 5:46.4 | जवान | Tape label: इतना जवान राजा = कमज़ोर? (TOO YOUNG = WEAK?) | tape wipe (8 f) | debris, tape rip |
| 5:48.9 | बग़ावत | Big type: "बग़ावत" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 5:50.4 | सिकंदर | Words land one by one: "सिकंदर क्या करता है?" | word by word | tap |
| 5:50.6 | सिकंदर | Pin: Pella | pop | tap |
| 5:52.0 | मिट्टी | Veo clip V08: Thebes in ruins at dusk (AI video) | in: dive · out: dive | whoosh, stamp hit |
| 5:52.1 | मिट्टी | Big type: "Thebes मिट्टी में" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 5:55.0 | छह | Counter rolls to 6,000 मारे गए | odometer roll (0.8 s) | ticking counter |
| 5:56.6 | तीस | Counter rolls to 30,000 ग़ुलाम बनाकर बेचे | odometer roll (0.8 s) | ticking counter |
| 5:59.5 | message | Big type: "message साफ़ था" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** fire, wind

## 6. Asia में कदम

### Scene 28 · 6:01.0–6:16.5 (15.4 s) · 334 BC Hellespont: Europe se Asia

**VO:** अब आता है तीन सौ चौंतीस ईसा पूर्व। सिकंदर की सेना Hellespont पार करती है, जिसे आज Turkey में Dardanelles कहते हैं, यानी Europe से Asia में। Greek लेखकों के मुताबिक़ साथ में करीब बत्तीस हज़ार पैदल और पाँच हज़ार घुड़सवार।

**Code:** `src/alexander/full/C06.tsx`, scenes 28–30 · India's official boundary drawn · 1 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 6:01.0 | था। | 23.600, 39.300 | 900 | 1,337 | 30° | io | Thebes | greece |
| 6:01.0 | था। | 23.600, 39.300 | 900 | 1,337 | 30° | io | Thebes | greece |
| 6:02.6 | ईसा | 25.600, 40.000 | 700 | 1,030 | 32° | io | Hellespont | anatolia |
| 6:05.0 | Hellespont | 26.400, 40.220 | 220 | 323 | 40° | io | Hellespont | hellespont |
| 6:06.7 | Turkey | 26.420, 40.200 | 230 | 337 | 40° | lin | Hellespont | hellespont |
| 6:09.0 | यानी | 26.600, 40.400 | 900 | 1,316 | 32° | io | Hellespont | anatolia |
| 6:10.7 | में। | 26.800, 40.200 | 950 | 1,393 | 32° | lin | Hellespont | anatolia |

**Assets:** V09 (the fleet crosses the Hellespont)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 6:01.7 | तीन | Year scrubber (345 to 325 BC) | marker rolls |  |
| 6:04.7 | Hellespont | Map label: Hellespont | fade + scale 0.9 to 1 |  |
| 6:06.1 | जिसे | Words land one by one: "Europe → Asia" | word by word |  |
| 6:07.1 | में | Map label: आज का Turkey (TODAY'S BORDER) | fade + scale 0.9 to 1 |  |
| 6:09.3 | Europe | Map label: EUROPE (यूरोप) | fade + scale 0.9 to 1 |  |
| 6:10.1 | Asia | Map label: ASIA (एशिया) | fade + scale 0.9 to 1 | whoosh |
| 6:10.9 | Greek | Veo clip V09: the fleet crosses the Hellespont (AI video) | in: dive · out: dive |  |

**Beds:** ticking counter, waves, wind

### Scene 29 · 6:16.5–6:37.1 (20.6 s) · Granicus: Cleitus ne jaan bachaayi

**VO:** पहली बड़ी लड़ाई Granicus नदी पर होती है। लड़ाई के बीच एक Persian घुड़सवार की तलवार सिकंदर के सिर के ठीक ऊपर उठ चुकी है। वार गिरे, उससे पहले, सिकंदर का दोस्त Cleitus उस Persian का हाथ काट देता है। ये नाम याद रखिए, Cleitus। क्योंकि आगे चलकर यही दोस्त, सिकंदर के अपने हाथों मारा जाएगा।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 6:17.7 | Granicus | 27.150, 40.200 | 260 | 381 | 40° | io | Granicus | hellespont |
| 6:18.9 | है। | 27.215, 40.215 | 26 | 38 | 46° | io | Granicus | granicus |
| 6:30.6 | ये | 27.215, 40.215 | 26 | 38 | 46° | hold | Granicus | granicus |
| 6:31.3 | रखिए, | 27.220, 40.210 | 120 | 176 | 40° | io | Granicus | granicus (fading in, 43%) |

**Assets:** V10 (horses plunge into the Granicus), V10-M, 21 (the Granicus river battle (plate)), 22 (a Persian noble with his sword raised (cut-out)), 23 (Cleitus's swing (hero cut-out)), 25 (Cleitus (portrait card))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 6:16.5 | पहली | Words land one by one: "पहली बड़ी लड़ाई" | word by word |  |
| 6:17.7 | Granicus | Tape label: Granicus नदी · 334 ई.पू. (THE FIRST BIG BATTLE) | tape wipe (8 f) | tape rip |
| 6:19.3 | लड़ाई | Veo clip V10: horses plunge into the Granicus (AI video) | in: dive · out: cut | low boom, whinny |
| 6:19.3 | लड़ाई | Veo MORPH V10-M: the map dives and turns into clip V10 (horses plunge into the Granicus) | Veo morph | low boom, whinny |
| 6:21.2 | तलवार | 2.5D shot: 21 (the Granicus river battle (plate)) + 22 (a Persian noble with his sword raised (cut-out)), dust | in: cut · out: cut | whoosh, stamp hit |
| 6:21.3 | तलवार | Big type: "Persian तलवार उठ चुकी" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 6:26.7 | सिकंदर | 2.5D shot: 21 (the Granicus river battle (plate)) + 22 (a Persian noble with his sword raised (cut-out)) + 23 (Cleitus's swing (hero cut-out)), dust | in: cut · out: fold |  |
| 6:27.8 | Cleitus | Tape label: Cleitus · सिकंदर का दोस्त ('BLACK' CLEITUS) | tape wipe (8 f) | tape rip, sword clash |
| 6:29.8 | काट | White flash | 11 f | whoosh, stamp hit |
| 6:29.8 | काट | Big type: "हाथ काट दिया" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 6:31.1 | याद | Person rises from the map: Cleitus (ALEXANDER'S FRIEND) [GPT 25 (Cleitus (portrait card))] | rises out of the map (0.7 s) | tape rip |
| 6:31.1 | याद | Tape label: ये नाम याद रखिए (REMEMBER THIS NAME) | tape wipe (8 f) | tape rip |
| 6:33.9 | यही | Words land one by one: "यही दोस्त" | word by word |  |
| 6:36.2 | मारा | Big type: "सिकंदर के हाथों मारा जाएगा" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** waves, wind, river, gallop

### Scene 30 · 6:37.1–6:48.6 (11.5 s) · Jeet ki teesri wajah: qismat

**VO:** और यहीं से एक बात दिखनी शुरू होती है। सिकंदर बार-बार मौत के बिल्कुल पास से निकलता है। ये उसकी जीत की तीसरी वजह है, क़िस्मत। दूसरी वजह अभी आगे आएगी।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 6:40.6 | सिकंदर | 27.250, 40.200 | 260 | 381 | 36° | io | Granicus | hellespont |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| | | the camera move above carries the scene | | |

## 7. दो बार भागा शहंशाह

### Scene 31 · 6:48.6–7:10.6 (22.1 s) · 333 BC Issus: Darius rath mod kar bhaaga

**VO:** तीन सौ तैंतीस ईसा पूर्व। Issus के पास, पहाड़ों और समंदर के बीच एक पतली पट्टी पर, Persia का शहंशाह Darius ख़ुद सिकंदर के सामने आता है। Darius की सेना कहीं बड़ी है। पर जैसे ही सिकंदर के घुड़सवार Darius के रथ की तरफ़ बढ़ते हैं, Darius अपना रथ मोड़ता है, और भाग जाता है। राजा को भागते देख, पूरी सेना भाग खड़ी होती है।

**Code:** `src/alexander/full/C07.tsx`, scenes 31–34 · fills: everything west of the Euphrates (Darius's offer) (Macedon gold #E8B43A) · rivers drawn: Euphrates · India's official boundary drawn · 3 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 6:48.6 | आएगी। | 27.300, 40.200 | 300 | 440 | 34° | lin | Granicus | hellespont |
| 6:48.6 | आएगी। | 27.300, 40.200 | 300 | 440 | 34° | io | Granicus | hellespont |
| 6:49.6 | ईसा | 36.000, 37.000 | 700 | 1,073 | 32° | whip | Issus | anatolia |
| 6:53.0 | एक | 36.150, 36.850 | 260 | 399 | 40° | io | Issus | issus (fading in, 30%) |
| 6:55.4 | Darius | 36.200, 36.860 | 240 | 369 | 40° | lin | Issus | issus (fading in, 43%) |
| 7:01.3 | के | 36.200, 36.860 | 220 | 338 | 42° | lin | Issus | issus (fading in, 56%) |

**Assets:** D01 (Darius III), 26 (the plain of Issus (plate)), 27 (Darius turns his chariot and flees (hero cut-out)), 28 (Companion cavalry charging, from behind (foreground layer)), V11 (the Persian army breaks and flees at Issus)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 6:48.6 | तीन | Year scrubber (345 to 325 BC) | marker rolls |  |
| 6:50.5 | Issus | Pin: Issus (333 BC) | pop | tap |
| 6:51.3 | पहाड़ों | Map label: पहाड़ (AMANUS RANGE) | fade + scale 0.9 to 1 |  |
| 6:52.1 | समंदर | Map label: समंदर (GULF OF ISSUS) | fade + scale 0.9 to 1 |  |
| 6:55.4 | Darius | Person rises from the map: दारा तृतीय (DARIUS III · SHAHANSHAH) [GPT D01 (Darius III)] | rises out of the map (0.7 s) |  |
| 6:57.9 | है। | Army tokens | pop | armor |
| 6:59.2 | कहीं | Tape label: Darius की सेना कहीं बड़ी (FAR LARGER) | tape wipe (8 f) | tape rip |
| 7:01.4 | घुड़सवार | 2.5D shot: 26 (the plain of Issus (plate)) + 27 (Darius turns his chariot and flees (hero cut-out)) + 28 (Companion cavalry charging, from behind (foreground layer)), dust | in: dive · out: dive |  |
| 7:02.8 | रथ | Big type: "सीधे Darius के रथ की तरफ़" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 7:05.2 | मोड़ता | Big type: "रथ मोड़ा · भागा" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 7:07.6 | भागते | Veo clip V11: the Persian army breaks and flees at Issus (AI video) | in: dive · out: dive | whoosh |
| 7:08.6 | पूरी | Big type: "पूरी सेना भाग खड़ी" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** ticking counter, wind, battle, gallop

### Scene 32 · 7:10.6–7:20.7 (10.0 s) · Doosri wajah: sena ek aadmi par tiki

**VO:** यही थी Persia की सबसे बड़ी कमज़ोरी, और सिकंदर की जीत की दूसरी वजह। इतनी बड़ी सेना, एक आदमी पर टिकी थी। राजा भागा, तो सेना भागी।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 7:11.1 | Persia | 36.400, 36.700 | 600 | 924 | 30° | io | Issus | anatolia |

**Assets:** 29 (Darius's captured royal tent (plate)), 30 (Darius's mother, wife and daughters (cut-out))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 7:18.6 | राजा | Big type: "राजा भागा, तो सेना भागी" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 7:20.6 | भागी। | 2.5D shot: 29 (Darius's captured royal tent (plate)) + 30 (Darius's mother, wife and daughters (cut-out)) | in: popup · out: fold | whoosh, page turn |

### Scene 33 · 7:20.7–7:35.3 (14.6 s) · Darius ka parivaar, khat aur jawaab

**VO:** Darius की माँ, पत्नी और बेटियाँ पकड़ी जाती हैं। Darius ख़त लिखता है, परिवार वापस दे दो, और Euphrates नदी तक की सारी ज़मीन ले लो। सिकंदर का जवाब आता है, अब Asia का राजा मैं हूँ। परिवार चाहिए, तो ख़ुद आकर माँगो।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 7:24.4 | ख़त | 36.300, 36.700 | 650 | 1,001 | 30° | lin | Issus | anatolia |
| 7:27.3 | Euphrates | 35.500, 33.500 | 2400 | 3,843 | 22° | io | Tyre | egypt (fading in, 4%) |
| 7:30.3 | आता | 35.600, 33.500 | 2300 | 3,682 | 22° | lin | Tyre | egypt (fading in, 12%) |

**Highlights:** 7:28.2 Highlight: everything west of the Euphrates (Darius's offer) in Macedon gold #E8B43A, wipes in from around Ipsus (30, 37) over 0.9 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 7:28.2 | सारी | Highlight: everything west of the Euphrates (Darius's offer) in Macedon gold #E8B43A, wipes in from around Ipsus (30, 37) over 0.9 s | wipe from centre | whoosh |

### Scene 34 · 7:35.3–7:59.3 (24.0 s) · Tyre: samundar par sadak, aaj zameen se juda

**VO:** तीन सौ बत्तीस ईसा पूर्व में Tyre शहर, जो किनारे से करीब एक किलोमीटर दूर एक द्वीप पर था, सिकंदर को अंदर आने से मना करता है। तो सिकंदर समंदर के ऊपर सड़क बनवाता है। सात महीने की घेराबंदी के बाद Tyre गिरता है। और आज भी अगर आप satellite map पर Tyre देखोगे, तो वो द्वीप नहीं है। वो ज़मीन से जुड़ा हुआ है। सिकंदर की उसी सड़क पर सदियों तक रेत जमती रही।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 7:36.6 | में | 35.300, 33.300 | 120 | 193 | 34° | io | Tyre | levant |
| 7:45.1 | ऊपर | 35.205, 33.271 | 5 | 8.0 | 44° | io | Tyre | tyre |
| 7:49.9 | और | 35.205, 33.271 | 5 | 8.0 | 44° | hold | Tyre | tyre |
| 7:51.4 | map | 35.203, 33.272 | 9 | 14 | 34° | io | Tyre | tyre |

**Assets:** 31 (Tyre, the island city, and the half-built causeway (plate)), V12 (the causeway at Tyre under arrow fire), V12-M

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 7:37.0 | Tyre | Pin: Tyre (332 BC) | pop | tap |
| 7:39.0 | एक | Tape label: किनारे से ~1 km दूर, द्वीप पर (AN ISLAND CITY) | tape wipe (8 f) | tape rip |
| 7:40.0 | एक | 2.5D shot: 31 (Tyre, the island city, and the half-built causeway (plate)) | in: popup · out: fold | whoosh, page turn |
| 7:42.6 | मना | Big type: "अंदर आने से मना" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 7:45.4 | सड़क | Big type: "समंदर के ऊपर सड़क" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 7:46.0 | बनवाता | Veo clip V12: the causeway at Tyre under arrow fire (AI video) | in: dive · out: dive | low boom |
| 7:46.0 | बनवाता | Veo MORPH V12-M: the map dives and turns into clip V12 (the causeway at Tyre under arrow fire) | Veo morph | low boom |
| 7:46.7 | सात | Tape label: 7 महीने की घेराबंदी (A SEVEN-MONTH SIEGE) | tape wipe (8 f) | tape rip, arrow |
| 7:49.1 | गिरता | Big type: "Tyre गिरा" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 7:50.9 | satellite | Tape label: आज का satellite map (SENTINEL-2 · TODAY) | tape wipe (8 f) | tape rip |
| 7:54.4 | ज़मीन | Big type: "द्वीप नहीं · ज़मीन से जुड़ा" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 7:55.9 | सिकंदर | Tape label: सिकंदर की सड़क पर सदियों तक रेत जमती रही (SAND BUILT UP ON THE CAUSEWAY OVER CENTURIES) | tape wipe (8 f) | tape rip |

**Beds:** waves, battle

### Scene 35 · 7:59.3–8:08.6 (9.3 s) · Egypt bina lade, Alexandria

**VO:** Egypt बिना लड़े हार मान लेता है, और वहाँ सिकंदर एक शहर बसाता है, Alexandria। जो आज भी Egypt का दूसरा सबसे बड़ा शहर है।

**Code:** `src/alexander/full/C08.tsx`, scenes 35–39 · fills: today's Egypt (Macedon gold #E8B43A); the Persian Empire (Persian red #B3122E) · India's official boundary drawn · 2 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 7:59.3 | रही। | 35.205, 33.272 | 10 | 16 | 33° | lin | Tyre | tyre |
| 7:59.3 | रही। | 35.205, 33.272 | 10 | 16 | 33° | io | Tyre | tyre |
| 8:00.5 | हार | 31.200, 29.600 | 1500 | 2,504 | 26° | whip | Memphis | egypt (fading in, 77%) |
| 8:01.8 | वहाँ | 31.000, 29.800 | 1400 | 2,333 | 26° | lin | Memphis | egypt (fading in, 85%) |
| 8:03.1 | शहर | 29.950, 31.150 | 150 | 246 | 40° | io | Alexandria | alexandria |
| 8:05.2 | जो | 29.930, 31.180 | 130 | 214 | 40° | lin | Alexandria | alexandria |
| 8:06.1 | Egypt | 29.910, 31.200 | 75 | 123 | 40° | io | Alexandria | alexandria |

**Assets:** 32 (Alexandria being laid out, 331 BC (plate))

**Highlights:** 7:59.6 Highlight: today's Egypt in Macedon gold #E8B43A, wipes in from around Memphis (31, 30) over 0.9 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 7:59.6 | Egypt | Highlight: today's Egypt in Macedon gold #E8B43A, wipes in from around Memphis (31, 30) over 0.9 s | wipe from centre | whoosh, stamp hit |
| 7:59.7 | बिना | Map label: Egypt (NO BATTLE) | fade + scale 0.9 to 1 | whoosh, stamp hit |
| 7:59.9 | बिना | Big type: "Egypt: बिना लड़े हार मानी" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 8:03.3 | बसाता | 2.5D shot: 32 (Alexandria being laid out, 331 BC (plate)), dust | in: popup · out: fold | whoosh, page turn |
| 8:04.2 | Alexandria। | Pin: Alexandria (TODAY · EGYPT) | pop | tap |
| 8:06.8 | दूसरा | Tape label: आज: Egypt का दूसरा सबसे बड़ा शहर (TODAY: EGYPT'S SECOND-LARGEST CITY) | tape wipe (8 f) | tape rip |

**Beds:** wind

### Scene 36 · 8:08.6–8:23.6 (15.0 s) · 331 BC Gaugamela: senaon ki ginti

**VO:** फिर तीन सौ इकत्तीस ईसा पूर्व। Gaugamela का खुला मैदान, आज के Iraq में। Greek लेखक Darius की सेना दस लाख बताते हैं, आज के इतिहासकार उसे पचास हज़ार से एक लाख के बीच मानते हैं। सिकंदर के पास करीब सैंतालीस हज़ार।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 8:08.6 | है। | 29.910, 31.200 | 66 | 108 | 40° | lin | Alexandria | alexandria |
| 8:09.7 | इकत्तीस | 43.700, 35.200 | 2600 | 4,079 | 24° | whip | the whole map | persia (fading in, 94%) |
| 8:11.0 | Gaugamela | 43.600, 35.400 | 2400 | 3,756 | 24° | lin | Gaugamela | persia |
| 8:12.2 | मैदान, | 43.450, 36.480 | 700 | 1,081 | 32° | io | Gaugamela | persia |
| 8:13.1 | के | 43.450, 36.480 | 680 | 1,050 | 32° | lin | Gaugamela | persia |
| 8:14.2 | Greek | 43.800, 33.600 | 2800 | 4,478 | 22° | io | the whole map | persia (fading in, 86%) |
| 8:14.9 | Darius | 43.800, 33.600 | 2750 | 4,398 | 22° | lin | the whole map | persia (fading in, 88%) |
| 8:20.7 | हैं। | 43.420, 36.575 | 78 | 120 | 44° | io | Gaugamela | gaugamela |

**Assets:** V13 (Gaugamela: the Persian line at dawn)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 8:09.1 | तीन | Year scrubber (345 to 325 BC) | marker rolls |  |
| 8:11.0 | Gaugamela | Pin: Gaugamela (331 BC) | pop | tap |
| 8:12.0 | खुला | Map label: खुला मैदान (AN OPEN PLAIN) | fade + scale 0.9 to 1 |  |
| 8:13.3 | Iraq | Map label: Iraq (TODAY) | fade + scale 0.9 to 1 |  |
| 8:14.2 | Greek | Card: Greek लेखक (ARRIAN · PLUTARCH) | drops in (8 f) | paper flick, whoosh |
| 8:14.8 | Darius | Veo clip V13: Gaugamela: the Persian line at dawn (AI video) | in: dive · out: dive |  |
| 8:21.1 | सिकंदर | Army tokens | pop | armor |

**Beds:** ticking counter, march, wind

### Scene 37 · 8:23.6–8:36.4 (12.7 s) · Hansiya rath, darar, Darius phir bhaaga

**VO:** Persians पहियों पर हँसिया लगे रथ छोड़ते हैं, मक़दूनी कतारें रास्ता देकर उन्हें निकल जाने देती हैं। Persian कतार में एक दरार बनती है, सिकंदर तीर की तरह उसमें घुसता है, और Darius, फिर से भाग जाता है।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 8:23.6 | हज़ार। | 43.420, 36.567 | 68 | 105 | 45° | lin | Gaugamela | gaugamela |
| 8:25.1 | हँसिया | 43.420, 36.560 | 55 | 85 | 46° | io | Gaugamela | gaugamela |
| 8:25.7 | छोड़ते | 43.420, 36.560 | 55 | 85 | 46° | hold | Gaugamela | gaugamela |
| 8:29.5 | हैं। | 43.430, 36.585 | 72 | 111 | 40° | io | Gaugamela | gaugamela |
| 8:32.6 | तीर | 43.430, 36.590 | 64 | 99 | 40° | lin | Gaugamela | gaugamela |
| 8:34.5 | Darius, | 43.450, 36.615 | 56 | 86 | 40° | io | Gaugamela | gaugamela |
| 8:36.0 | है। | 44.900, 35.800 | 900 | 1,402 | 28° | io | Gaugamela | persia |

**Assets:** V14 (scythed chariots charge and the lanes open), V14-M, 27 (Darius turns his chariot and flees (hero cut-out))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 8:24.8 | हँसिया | Big type: "पहियों पर हँसिया लगे रथ" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 8:25.7 | छोड़ते | Veo clip V14: scythed chariots charge and the lanes open (AI video) | in: dive · out: dive | low boom |
| 8:25.7 | छोड़ते | Veo MORPH V14-M: the map dives and turns into clip V14 (scythed chariots charge and the lanes open) | Veo morph | low boom |
| 8:27.4 | रास्ता | Big type: "कतारों ने रास्ता दे दिया" | slam (5 f from 1.4x) | whoosh, stamp hit, wood crack |
| 8:30.9 | दरार | Big type: "Persian कतार में दरार" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 8:32.6 | तीर | Big type: "सिकंदर: तीर की तरह" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 8:34.4 | Darius, | Person rises from the map: Darius (RUNS AGAIN) [GPT 27 (Darius turns his chariot and flees (hero cut-out))] | rises out of the map (0.7 s) |  |
| 8:35.5 | भाग | Big type: "Darius फिर से भागा" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** gallop, battle

### Scene 38 · 8:36.4–8:52.9 (16.6 s) · Babylon, Susa: 50,000 Talent chaandi

**VO:** Babylon दरवाज़े खोल देता है। Susa के ख़ज़ाने में, Greek लेखकों के मुताबिक़, पचास हज़ार Talent चाँदी मिलती है। इसे ऐसे समझिए, Athens की एक साल की कमाई करीब हज़ार Talent थी। यानी Athens की पचास साल की कमाई, एक ख़ज़ाने में।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 8:37.0 | दरवाज़े | 44.420, 32.600 | 260 | 421 | 36° | io | Babylon | mesopotamia |
| 8:38.3 | Susa | 44.420, 32.600 | 250 | 404 | 36° | lin | Babylon | mesopotamia |
| 8:39.2 | ख़ज़ाने | 48.250, 32.250 | 300 | 487 | 36° | whip | Susa | mesopotamia |

**Assets:** 33 (the Ishtar Gate of Babylon opens (plate))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 8:36.4 | Babylon | Pin: Babylon (331 BC) | pop | tap, whoosh |
| 8:36.9 | दरवाज़े | 2.5D shot: 33 (the Ishtar Gate of Babylon opens (plate)), dust | in: dive · out: dive |  |
| 8:38.4 | Susa | Pin: Susa (THE TREASURY) | pop | tap |
| 8:39.8 | Greek | Card: Greek लेखकों के मुताबिक़ (ARRIAN) | drops in (8 f) | paper flick |
| 8:41.1 | पचास | Counter rolls to 50,000 Talent चाँदी | odometer roll (0.8 s) | ticking counter |
| 8:49.9 | पचास | Big type: "Athens की 50 साल की कमाई" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 8:51.9 | ख़ज़ाने | Tape label: = एक ख़ज़ाना (ONE TREASURY) | tape wipe (8 f) | tape rip |

**Beds:** wind

### Scene 39 · 8:52.9–9:04.4 (11.5 s) · Persepolis jala, Darius mara, sultanat khatam

**VO:** तीन सौ तीस ईसा पूर्व में Persepolis का महल जलता है, और कुछ महीनों बाद Darius को उसका अपना ही Satrap मार देता है। करीब दो सौ बीस साल पुरानी Persian सल्तनत, ख़त्म।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 8:52.9 | में। | 48.250, 32.220 | 270 | 439 | 36° | lin | Susa | mesopotamia |
| 8:54.6 | Persepolis | 52.890, 30.000 | 300 | 499 | 36° | whip | Persepolis | fars |
| 8:55.4 | महल | 52.890, 29.980 | 260 | 432 | 38° | lin | Persepolis | fars |
| 8:57.2 | बाद | 52.800, 33.000 | 2000 | 3,220 | 26° | io | Persia | persia |
| 8:58.2 | उसका | 53.200, 33.400 | 1900 | 3,046 | 26° | lin | Persia | persia |
| 9:01.0 | सौ | 49.000, 32.000 | 3300 | 5,373 | 18° | io | the whole map | persia (fading in, 65%) |

**Assets:** V15 (Persepolis burns at night), 35 (Darius dying in the wagon (plate))

**Highlights:** 9:00.6 Highlight: the Persian Empire in Persian red #B3122E, wipes in from around Susa (50, 32) over 1 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 8:54.6 | Persepolis | Pin: Persepolis (330 BC) | pop | tap, whoosh |
| 8:55.2 | महल | Veo clip V15: Persepolis burns at night (AI video) | in: dive · out: dive | whoosh, stamp hit |
| 8:55.6 | जलता | Big type: "Persepolis जला" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 8:57.5 | Darius | Pin: Darius मारा गया (PARTHIA · 330 BC) | pop | tap, whoosh |
| 8:58.1 | उसका | 2.5D shot: 35 (Darius dying in the wagon (plate)), dust | in: popup · out: fold | whoosh, page turn |
| 8:59.0 | Satrap | Big type: "अपने ही Satrap ने मारा" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 9:00.6 | करीब | Highlight: the Persian Empire in Persian red #B3122E, wipes in from around Susa (50, 32) over 1 s | wipe from centre | paper slide, whoosh, tape rip |
| 9:00.8 | दो | Tape label: Persian सल्तनत: ~550 → 330 ई.पू. (THE ACHAEMENID EMPIRE · ~220 YEARS) | tape wipe (8 f) | whoosh, tape rip |
| 9:03.5 | ख़त्म। | Big type: "220 साल की सल्तनत · ख़त्म" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** fire, wind

## 8. आधा हिसाब

### Scene 40 · 9:04.4–9:19.1 (14.7 s) · Aadha hisaab: teen wajahein; ab saamne Bharat

**VO:** तो अभी तक का हिसाब देखें, तो पहले सवाल का जवाब लगभग मिल चुका है। Philip की सेना, भागने वाला शहंशाह, और क़िस्मत। पर अब सिकंदर के सामने आने वाला था भारत। और यहाँ आते-आते असली दिक्कतें शुरू होती हैं।

**Code:** `src/alexander/full/C09.tsx`, scenes 40–42 · fills: India (official boundary) (saffron #FF9933) · India's official boundary drawn

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 9:04.4 | ख़त्म। | 49.000, 32.000 | 3150 | 5,129 | 18° | lin | the whole map | persia (fading in, 71%) |
| 9:04.4 | ख़त्म। | 49.000, 32.000 | 3150 | 5,129 | 18° | io | the whole map | persia (fading in, 71%) |
| 9:08.6 | है। | 48.200, 32.300 | 3000 | 4,869 | 18° | lin | the whole map | persia (fading in, 77%) |
| 9:12.5 | पर | 48.000, 32.400 | 2950 | 4,782 | 18° | lin | the whole map | persia (fading in, 79%) |
| 9:14.5 | था | 76.500, 26.000 | 3700 | 6,385 | 18° | whip | the whole map | india (fading in, 49%) |
| 9:17.2 | असली | 76.300, 26.300 | 3500 | 6,024 | 18° | lin | the whole map | india (fading in, 57%) |

**Highlights:** 9:14.8 Highlight: India (official boundary) in saffron #FF9933, wipes in from around Ganga Plain (78, 23) over 0.9 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 9:13.6 | सामने | Big type: "अब सामने: भारत" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 9:14.8 | भारत। | Highlight: India (official boundary) in saffron #FF9933, wipes in from around Ganga Plain (78, 23) over 0.9 s | wipe from centre | whoosh |
| 9:14.9 | भारत। | Map label: भारत (INDIA) | fade + scale 0.9 to 1 | whoosh |
| 9:17.2 | असली | Big type: "असली दिक्कतें यहाँ से" | slam (5 f from 1.4x) | whoosh, stamp hit |

### Scene 41 · 9:19.1–9:32.4 (13.3 s) · Bactria-Sogdiana: teen saal ghaat ki ladaai

**VO:** बीच में तीन साल Bactria और Sogdiana में निकलते हैं, यानी आज का Afghanistan, Uzbekistan और Tajikistan। यहाँ के क़बीले आमने-सामने नहीं लड़ते, घात लगाकर मारते हैं और पहाड़ों में ग़ायब हो जाते हैं।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 9:19.9 | साल | 67.600, 38.300 | 1500 | 2,260 | 26° | whip | Samarkand | oxus (fading in, 77%) |
| 9:22.3 | यानी | 67.800, 38.200 | 1450 | 2,188 | 26° | lin | Samarkand | oxus (fading in, 81%) |
| 9:23.3 | Afghanistan, | 68.000, 37.200 | 2400 | 3,670 | 22° | io | Bactra | oxus (fading in, 4%) |
| 9:26.0 | यहाँ | 68.200, 37.600 | 2300 | 3,499 | 22° | lin | Bactra | oxus (fading in, 12%) |
| 9:27.0 | क़बीले | 69.000, 38.400 | 900 | 1,354 | 30° | io | Samarkand | oxus |

**Assets:** V16 (an ambush in the Sogdian mountains)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 9:19.5 | तीन | Tape label: 3 साल · 329–327 ई.पू. (BACTRIA AND SOGDIANA) | tape wipe (8 f) | tape rip |
| 9:20.1 | Bactria | Map label: Bactria (BAKHTRISH) | fade + scale 0.9 to 1 |  |
| 9:20.9 | Sogdiana | Map label: Sogdiana (SUGUDA) | fade + scale 0.9 to 1 |  |
| 9:27.6 | आमने-सामने | Veo clip V16: an ambush in the Sogdian mountains (AI video) | in: dive · out: dive |  |
| 9:28.8 | घात | Big type: "आमने-सामने नहीं · घात" | slam (5 f from 1.4x) | whoosh, stamp hit, arrow |
| 9:31.1 | ग़ायब | Big type: "फिर पहाड़ों में ग़ायब" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** wind, battle cry, wind snow

### Scene 42 · 9:32.4–9:42.5 (10.2 s) · Samarkand: Sikandar ne Cleitus ko maara

**VO:** और यहीं Samarkand में, एक दावत में झगड़े के बाद, नशे में सिकंदर भाले से Cleitus को मार देता है। वही दोस्त, जिसने Granicus पर उसकी जान बचाई थी।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 9:33.0 | Samarkand | 66.960, 39.500 | 300 | 444 | 36° | io | Samarkand | oxus |

**Assets:** V17 (the empty feast hall at Samarkand), 25 (Cleitus (portrait card)), 21 (the Granicus river battle (plate)), 23 (Cleitus's swing (hero cut-out))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 9:32.8 | Samarkand | Pin: Samarkand (MARAKANDA · 328 BC) | pop | tap |
| 9:33.9 | दावत | Veo clip V17: the empty feast hall at Samarkand (AI video) | in: dive · out: dive | whoosh, stamp hit |
| 9:34.0 | दावत | Big type: "एक दावत · एक झगड़ा" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 9:35.5 | नशे | Big type: "नशे में · भाला" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 9:37.2 | Cleitus | Person rises from the map: Cleitus (ALEXANDER'S FRIEND) [GPT 25 (Cleitus (portrait card))] | rises out of the map (0.7 s) | whoosh, thud |
| 9:38.7 | वही | Big type: "वही दोस्त" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 9:39.9 | Granicus | 2.5D shot: 21 (the Granicus river battle (plate)) + 23 (Cleitus's swing (hero cut-out)), dust | in: popup · out: fold | whoosh, page turn, tape rip |
| 9:40.0 | Granicus | Tape label: Granicus, 334 ई.पू.: इसी ने जान बचाई (THE MAN WHO SAVED HIS LIFE) | tape wipe (8 f) | whoosh, page turn, tape rip |

**Beds:** fire, wind

## 9. भारत

### Scene 43 · 9:42.5–10:04.4 (21.8 s) · 327 BC Hindu Kush paar; Sindhu se India naam

**VO:** तीन सौ सत्ताईस ईसा पूर्व। सिकंदर Hindu Kush पहाड़ पार करता है, और उस time के भारत में उतरता है। आज का Pakistan वाला Punjab और Khyber Pakhtunkhwa, ये सब उस time के भारत का हिस्सा था। और मज़ेदार बात ये है कि India नाम भी इसी सिंधु नदी से आया। Persian लोग सिंधु को हिंदु कहते थे, और Greeks ने उसे बना दिया Indos।

**Code:** `src/alexander/full/C10.tsx`, scenes 43–46 · fills: India (official boundary) (saffron #FF9933); the north-west (Gandhara to the lower Indus) (saffron #FF9933); Porus's kingdom (Porus green #1FA05A) · rivers drawn: Indus, Jhelum · India's official boundary drawn · 3 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 9:42.5 | थी। | 66.960, 39.500 | 270 | 400 | 36° | lin | Samarkand | oxus |
| 9:42.5 | थी। | 66.960, 39.500 | 270 | 400 | 36° | io | Samarkand | oxus |
| 9:43.2 | सत्ताईस | 69.400, 35.600 | 1500 | 2,342 | 28° | whip | the Hindu Kush | oxus (fading in, 77%) |
| 9:45.0 | सिकंदर | 69.300, 35.500 | 1400 | 2,188 | 28° | lin | the Hindu Kush | india |
| 9:47.8 | time | 71.600, 33.900 | 1100 | 1,753 | 28° | io | Massaga | hindukush (fading in, 20%) |
| 9:48.8 | है। | 71.800, 33.800 | 1050 | 1,675 | 28° | lin | Taxila | hindukush (fading in, 28%) |
| 9:49.6 | का | 72.400, 32.400 | 2100 | 3,404 | 24° | io | Porus's kingdom | india |
| 9:52.8 | सब | 74.500, 31.000 | 3000 | 4,937 | 22° | io | the whole map | india (fading in, 77%) |
| 9:55.2 | मज़ेदार | 74.600, 30.800 | 2900 | 4,783 | 22° | lin | the whole map | india (fading in, 81%) |
| 9:57.9 | इसी | 71.200, 31.200 | 2300 | 3,777 | 24° | io | Multan | india |
| 10:03.5 | Indos। | 71.000, 31.000 | 2250 | 3,703 | 24° | lin | Multan | india |

**Assets:** V18 (the army crosses the Hindu Kush in snow)

**Highlights:** 9:52.5 Highlight: India (official boundary) in saffron #FF9933, wipes in from around Delhi (77, 26) over 0.9 s; 9:52.5 Highlight: the north-west (Gandhara to the lower Indus) in saffron #FF9933, wipes in from around Taxila (72.5, 33) over 0.9 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 9:42.5 | तीन | Year scrubber (345 to 320 BC) | marker rolls | paper slide |
| 9:45.2 | Hindu | Map label: Hindu Kush (THE MOUNTAINS) | fade + scale 0.9 to 1 | whoosh |
| 9:45.9 | पहाड़ | Veo clip V18: the army crosses the Hindu Kush in snow (AI video) | in: dive · out: dive | whoosh |
| 9:46.4 | पार | Big type: "Hindu Kush पार" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 9:48.5 | उतरता | Big type: "अब भारत में" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 9:50.6 | Punjab | Map label: Punjab (TODAY: PAKISTAN) | fade + scale 0.9 to 1 |  |
| 9:51.4 | Khyber | Map label: Khyber Pakhtunkhwa (TODAY: PAKISTAN) | fade + scale 0.9 to 1 |  |
| 9:52.5 | ये | Highlight: India (official boundary) in saffron #FF9933, wipes in from around Delhi (77, 26) over 0.9 s | wipe from centre | whoosh |
| 9:52.5 | ये | Highlight: the north-west (Gandhara to the lower Indus) in saffron #FF9933, wipes in from around Taxila (72.5, 33) over 0.9 s | wipe from centre | whoosh |
| 9:53.8 | भारत | Map label: उस time का भारत (INDIA, 327 BC) | fade + scale 0.9 to 1 | whoosh |
| 9:54.2 | हिस्सा | Big type: "ये सब भारत का हिस्सा" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 9:56.6 | India | Tape label: India नाम कहाँ से आया? (WHERE THE NAME COMES FROM) | tape wipe (8 f) | tape rip |

**Beds:** ticking counter, wind snow, river

### Scene 44 · 10:04.4–10:26.3 (21.9 s) · Massaga: takhne me teer, auratein aakhir tak ladin

**VO:** पर भारत में घुसते ही सिकंदर को पहला झटका लगता है। Swat घाटी में Assakenoi लोगों का क़िला, Massaga। यहाँ लड़ते हुए एक तीर सिकंदर के टख़ने में लगता है। सोचिए, भारत की ज़मीन पर कदम रखते ही पहला घाव। और Diodorus लिखते हैं कि जब Massaga के आदमी गिरने लगे, तो वहाँ की औरतों ने उनके हथियार उठा लिए, और आख़िर तक लड़ीं।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 10:06.9 | झटका | 71.900, 34.400 | 900 | 1,426 | 30° | io | Massaga | hindukush (fading in, 53%) |
| 10:08.2 | Swat | 71.900, 34.600 | 300 | 474 | 36° | io | Massaga | swat |
| 10:10.7 | Massaga। | 71.900, 34.600 | 280 | 443 | 36° | lin | Massaga | swat |
| 10:14.9 | सोचिए, | 71.900, 34.600 | 270 | 427 | 36° | lin | Massaga | swat |
| 10:19.2 | Diodorus | 71.930, 34.620 | 320 | 506 | 34° | io | Massaga | swat (fading in, 95%) |

**Assets:** 36 (Massaga, the fort in the Swat valley (plate)), 38 (the arrow in the ankle (macro plate)), 37 (the women of Massaga fight on (cut-out))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 10:06.5 | पहला | Big type: "पहला झटका" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 10:08.0 | Swat | Map label: Swat घाटी (SWAT VALLEY) | fade + scale 0.9 to 1 |  |
| 10:10.3 | Massaga। | Pin: Massaga (ASSAKENOI FORT · 327 BC) | pop | tap |
| 10:11.3 | यहाँ | 2.5D shot: 36 (Massaga, the fort in the Swat valley (plate)), dust | in: popup · out: cut | whoosh, page turn |
| 10:12.7 | तीर | Big type: "एक तीर" | slam (5 f from 1.4x) | whoosh, stamp hit, arrow |
| 10:13.5 | टख़ने | 2.5D shot: 38 (the arrow in the ankle (macro plate)) | in: cut · out: fold | whoosh, stamp hit |
| 10:13.5 | टख़ने | White flash | 11 f | whoosh, stamp hit |
| 10:13.6 | टख़ने | Big type: "सिकंदर के टख़ने में" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 10:15.8 | भारत | Big type: "भारत की ज़मीन पर पहला घाव" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 10:19.2 | Diodorus | Card: Diodorus लिखते हैं (DIODORUS SICULUS · BOOK 17) | drops in (8 f) | paper flick |
| 10:21.4 | आदमी | Big type: "आदमी गिरने लगे" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 10:23.1 | औरतों | 2.5D shot: 36 (Massaga, the fort in the Swat valley (plate)) + 37 (the women of Massaga fight on (cut-out)), dust | in: popup · out: fold | whoosh, page turn |
| 10:25.4 | आख़िर | Big type: "आख़िर तक लड़ीं" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** wind, battle

### Scene 45 · 10:26.3–10:49.7 (23.5 s) · Taxila: Ambhi ne raasta diya

**VO:** फिर आता है Taxila, यानी तक्षशिला, जिसे परंपरा दुनिया के सबसे पुराने विद्या-केंद्रों में गिनती है। यहाँ के राजा Ambhi की, Jhelum के पार वाले राजा Porus से पुरानी दुश्मनी थी। तो Ambhi ने सोचा, दुश्मन का दुश्मन दोस्त। उसने सिकंदर को तोहफ़े दिए, और रास्ता दे दिया। भारत के इतिहास में Ambhi को इसी वजह से अच्छे शब्दों में याद नहीं किया जाता।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 10:26.3 | लड़ीं। | 71.930, 34.620 | 300 | 474 | 34° | lin | Massaga | swat |
| 10:27.6 | Taxila, | 72.830, 33.650 | 260 | 416 | 36° | io | Taxila | punjab |
| 10:33.6 | यहाँ | 72.830, 33.650 | 250 | 400 | 36° | lin | Taxila | punjab |
| 10:35.7 | पार | 73.250, 33.050 | 900 | 1,448 | 30° | io | the Jhelum (Hydaspes) | india |
| 10:42.3 | को | 73.200, 33.100 | 860 | 1,383 | 30° | lin | the Jhelum (Hydaspes) | india |
| 10:44.3 | भारत | 72.880, 33.600 | 330 | 528 | 34° | io | Taxila | punjab (fading in, 92%) |

**Assets:** 40 (Taxila, 326 BC (plate)), 39 (Ambhi (portrait card)), P01 (Porus), 41 (Ambhi's gifts reach Alexander's camp (plate))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 10:27.4 | Taxila, | Pin: तक्षशिला (TAXILA) | pop | tap |
| 10:28.5 | तक्षशिला, | 2.5D shot: 40 (Taxila, 326 BC (plate)), dust | in: dive · out: fold |  |
| 10:30.5 | दुनिया | Tape label: परंपरा में: दुनिया के सबसे पुराने विद्या-केंद्रों में (BY TRADITION, ONE OF THE WORLD'S OLDEST CENTRES OF LEARNING) | tape wipe (8 f) | tape rip |
| 10:34.4 | Ambhi | Person rises from the map: आम्भी (KING OF TAXILA) [GPT 39 (Ambhi (portrait card))] | rises out of the map (0.7 s) |  |
| 10:36.6 | Porus | Person rises from the map: पोरस (PORUS · ACROSS THE JHELUM) [GPT P01 (Porus)] | rises out of the map (0.7 s) |  |
| 10:37.6 | दुश्मनी | Big type: "पुरानी दुश्मनी" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 10:39.6 | दुश्मन | Big type: "दुश्मन का दुश्मन = दोस्त" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 10:42.4 | तोहफ़े | 2.5D shot: 41 (Ambhi's gifts reach Alexander's camp (plate)), dust | in: popup · out: fold | whoosh, page turn |
| 10:44.4 | भारत | Person rises from the map: आम्भी (AMBHI) [GPT 39 (Ambhi (portrait card))] | rises out of the map (0.7 s) |  |
| 10:48.3 | याद | Tape label: इतिहास में: अच्छे शब्दों में याद नहीं (HISTORY DOES NOT REMEMBER HIM KINDLY) | tape wipe (8 f) | tape rip |

**Beds:** wind

### Scene 46 · 10:49.7–11:02.1 (12.3 s) · Porus ka jawaab: apni sarhad par, apni sena ke saath

**VO:** अब सिकंदर Porus को संदेश भेजता है, आकर मुझे नज़राना दो, और मेरे सामने झुको। और Porus का जवाब आता है, मैं आपसे ज़रूर मिलूँगा। अपनी सरहद पर। और अपनी सेना के साथ।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 10:50.3 | सिकंदर | 73.250, 33.050 | 800 | 1,287 | 30° | io | the Jhelum (Hydaspes) | india |
| 10:55.9 | का | 73.600, 32.450 | 300 | 486 | 36° | io | Porus's kingdom | punjab |

**Assets:** 42 (Porus's court receives the envoy (plate)), 43 (the Macedonian envoy, from behind (foreground layer))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 10:55.5 | Porus | 2.5D shot: 42 (Porus's court receives the envoy (plate)) + 43 (the Macedonian envoy, from behind (foreground layer)) | in: popup · out: fold | whoosh, page turn |
| 10:57.2 | मैं | Words land one by one: "मैं आपसे ज़रूर मिलूँगा।" | word by word (0.2 s each) |  |
| 10:59.0 | अपनी | Words land one by one: "अपनी सरहद पर।" | word by word (0.2 s each) |  |
| 11:00.5 | अपनी | Big type: "और अपनी सेना के साथ" | slam (5 f from 1.4x) | whoosh, stamp hit |

## 10. Jhelum की वो रात

### Scene 47 · 11:02.1–11:19.0 (16.9 s) · 326 BC Jhelum: ufaan par nadi, is taraf Sikandar, us taraf Porus

**VO:** अब ये map ध्यान से देखिए। ये है Jhelum नदी, Greeks इसे Hydaspes कहते थे। ये तीन सौ छब्बीस ईसा पूर्व की गर्मियाँ हैं। Himalaya की बर्फ़ पिघल रही है, बारिश शुरू हो चुकी है, और नदी पूरे उफ़ान पर है। इस तरफ़ सिकंदर। उस तरफ़ Porus।

**Code:** `src/alexander/full/C11.tsx`, scenes 47–53 · India's official boundary drawn · 7 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 11:02.1 | साथ। | 73.600, 32.450 | 280 | 454 | 36° | lin | Porus's kingdom | punjab |
| 11:02.1 | साथ। | 73.600, 32.450 | 280 | 454 | 36° | io | Porus's kingdom | punjab |
| 11:03.6 | देखिए। | 73.640, 32.850 | 70 | 113 | 36° | io | the Jhelum (Hydaspes) | hydaspes |
| 11:06.3 | Hydaspes | 73.640, 32.860 | 66 | 106 | 36° | lin | the Jhelum (Hydaspes) | hydaspes |
| 11:12.3 | है, | 73.620, 32.830 | 60 | 97 | 38° | io | the Jhelum (Hydaspes) | hydaspes |
| 11:15.8 | इस | 73.610, 32.800 | 40 | 65 | 40° | io | the Jhelum (Hydaspes) | hydaspes |

**Assets:** V19 (the Jhelum in flood, the two camps)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 11:02.4 | map | Tape label: ये map ध्यान से देखिए (WATCH THE MAP) | tape wipe (8 f) | tape rip |
| 11:04.5 | Jhelum | Map label: Jhelum (THE GREEKS: HYDASPES) | fade + scale 0.9 to 1 |  |
| 11:08.0 | तीन | Year scrubber (345 to 320 BC) | marker rolls |  |
| 11:10.4 | Himalaya | Tape label: Himalaya की बर्फ़ पिघल रही है (SNOWMELT AND THE MONSOON) | tape wipe (8 f) | tape rip |
| 11:12.4 | बारिश | Veo clip V19: the Jhelum in flood, the two camps (AI video) | in: dive · out: dive |  |
| 11:14.9 | उफ़ान | Big type: "नदी उफ़ान पर" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 11:15.9 | इस | Pin | pop | tap |
| 11:15.9 | इस | Words land one by one: "इस तरफ़ सिकंदर · उस तरफ़ Porus" | word by word | tap |
| 11:17.4 | उस | Pin: Porus (EAST BANK) | pop | tap |

**Beds:** ticking counter, river

### Scene 48 · 11:19.0–11:38.4 (19.4 s) · Porus ki sena aur haathiyon ka plan

**VO:** Arrian के मुताबिक़ Porus के पास करीब तीस हज़ार पैदल, चार हज़ार घुड़सवार, तीन सौ रथ और दो सौ हाथी थे। और Porus का plan simple था, पर ज़बरदस्त। नदी के किनारे हाथी खड़े कर दो। घोड़े हाथी की गंध और आवाज़ से डरते हैं। तो सिकंदर के घुड़सवार नदी पार ही नहीं कर पाएँगे।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 11:19.2 | Arrian | 73.610, 32.800 | 38 | 61 | 40° | lin | the Jhelum (Hydaspes) | hydaspes |
| 11:29.9 | ज़बरदस्त। | 73.615, 32.805 | 34 | 55 | 42° | io | the Jhelum (Hydaspes) | hydaspes |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 11:19.0 | Arrian | Card: Arrian के मुताबिक़ (ARRIAN · ANABASIS V) | drops in (8 f) | paper flick |
| 11:27.5 | plan | Big type: "Porus का plan: simple, पर ज़बरदस्त" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 11:30.1 | नदी | Big type: "किनारे पर हाथी" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 11:32.3 | घोड़े | Tape label: घोड़े हाथी की गंध और आवाज़ से डरते हैं (HORSES PANIC AT THE SMELL AND SOUND OF ELEPHANTS) | tape wipe (8 f) | tape rip |
| 11:37.4 | कर | Big type: "घुड़सवार नदी पार नहीं कर पाएँगे" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** river

### Scene 49 · 11:38.4–11:54.1 (15.7 s) · Raat-raat bhar shor: Sikandar ki chaal

**VO:** तो सिकंदर एक चाल चलता है। रात-रात भर उसके घुड़सवार किनारे पर शोर मचाते, ऐसे जैसे अभी हमला होगा। Porus हर बार अपने हाथी लेकर सामने आ जाता। कई रातों तक यही चलता रहा। और फिर Porus ने इस शोर पर ध्यान देना छोड़ दिया।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 11:40.7 | है। | 73.600, 32.810 | 36 | 58 | 42° | lin | the Jhelum (Hydaspes) | hydaspes |
| 11:51.3 | Porus | 73.600, 32.815 | 34 | 55 | 42° | lin | the Jhelum (Hydaspes) | hydaspes |

**Assets:** V20 (torches and shouting on the bank at night)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 11:39.4 | चाल | Big type: "सिकंदर की चाल" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 11:41.4 | उसके | Veo clip V20: torches and shouting on the bank at night (AI video) | in: dive · out: dive | battle cry |
| 11:42.9 | शोर | Big type: "रात-रात भर शोर" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 11:48.6 | कई | Tape label: कई रातों तक, यही (NIGHT AFTER NIGHT) | tape wipe (8 f) | tape rip |
| 11:52.7 | ध्यान | Big type: "Porus ने ध्यान देना छोड़ा" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** crowd murmur, drum

### Scene 50 · 11:54.1–12:15.4 (21.3 s) · Toofaani raat: 27 km upar nadi paar

**VO:** और फिर आती है वो रात। तूफ़ान, बिजली, मूसलाधार बारिश। मुख्य कैंप में Craterus को छोड़ दिया जाता है, ताकि Porus को लगे कि पूरी सेना वहीं है। और सिकंदर करीब सत्ताईस किलोमीटर ऊपर जाकर, एक जंगल वाले द्वीप की आड़ में, नदी पार करता है। साथ में करीब पाँच हज़ार घुड़सवार और छह हज़ार पैदल।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 11:59.4 | बारिश। | 73.600, 32.810 | 38 | 61 | 40° | lin | the Jhelum (Hydaspes) | hydaspes |
| 12:05.0 | सिकंदर | 73.670, 32.930 | 62 | 100 | 36° | io | the Jhelum (Hydaspes) | hydaspes |
| 12:08.7 | वाले | 73.740, 33.040 | 40 | 64 | 40° | io | the Jhelum (Hydaspes) | hydaspes |
| 12:10.7 | करता | 73.750, 33.000 | 28 | 45 | 44° | io | the Jhelum (Hydaspes) | hydaspes |
| 12:10.9 | करता | 73.750, 33.000 | 28 | 45 | 44° | hold | the Jhelum (Hydaspes) | hydaspes |

**Assets:** 47 (Craterus (portrait card)), V21 (the storm crossing), V21-M

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 11:55.1 | वो | Big type: "और फिर वो रात" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 11:56.4 | तूफ़ान, | Words land one by one: "तूफ़ान, बिजली, मूसलाधार बारिश" | word by word | rumble |
| 11:57.2 | बिजली, | White flash | 11 f | whoosh |
| 11:59.2 | बारिश। | White flash | 11 f | whoosh |
| 12:00.3 | Craterus | Person rises from the map: Craterus (LEFT IN THE MAIN CAMP) [GPT 47 (Craterus (portrait card))] | rises out of the map (0.7 s) |  |
| 12:03.4 | पूरी | Tape label: दिखावा: पूरी सेना यहीं है (A DECOY) | tape wipe (8 f) | tape rip |
| 12:06.0 | सत्ताईस | Tape label: ~27 km ऊपर (UPSTREAM, IN THE STORM) | tape wipe (8 f) | tape rip |
| 12:08.3 | जंगल | Map label: जंगल वाला द्वीप (A WOODED ISLAND) | fade + scale 0.9 to 1 |  |
| 12:10.9 | करता | Veo clip V21: the storm crossing (AI video) | in: dive · out: dive | low boom, rumble |
| 12:10.9 | करता | Veo MORPH V21-M: the map dives and turns into clip V21 (the storm crossing) | Veo morph | low boom, rumble |

**Beds:** rain, river

### Scene 51 · 12:15.4–12:26.1 (10.7 s) · Ek aur dweep: chhaati tak paani

**VO:** पर यहाँ एक दिक्कत हो जाती है। जिसे वो दूसरा किनारा समझ रहे थे, वो असल में एक और द्वीप निकलता है। सैनिक छाती तक पानी में चलकर, किसी तरह पार पहुँचते हैं।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 12:15.8 | यहाँ | 73.775, 33.066 | 30 | 48 | 42° | io | the Jhelum (Hydaspes) | hydaspes |
| 12:21.2 | निकलता | 73.778, 33.067 | 28 | 45 | 42° | lin | the Jhelum (Hydaspes) | hydaspes |

**Assets:** V22 (chest-deep through the second channel)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 12:16.3 | दिक्कत | Big type: "पर एक दिक्कत" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 12:22.2 | सैनिक | Veo clip V22: chest-deep through the second channel (AI video) | in: dive · out: dive | whoosh |
| 12:22.6 | छाती | Big type: "छाती तक पानी" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** river

### Scene 52 · 12:26.1–12:41.3 (15.2 s) · Subah: Porus ka beta, keechad me dhanse rath

**VO:** सुबह होती है। Porus को ख़बर मिलती है, और वो अपने बेटे को दो हज़ार घुड़सवार और एक सौ बीस रथों के साथ भेजता है। पर बारिश से ज़मीन कीचड़ बन चुकी है, और रथ उसमें धँस जाते हैं। इस लड़ाई में Porus का बेटा मारा जाता है।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 12:26.5 | होती | 73.700, 32.930 | 62 | 100 | 36° | io | the Jhelum (Hydaspes) | hydaspes |
| 12:33.9 | पर | 73.740, 32.980 | 44 | 71 | 38° | io | the Jhelum (Hydaspes) | hydaspes |

**Assets:** 48 (Porus's son (portrait card)), V23 (the chariots sink in the mud)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 12:26.1 | सुबह | Big type: "सुबह · Porus को ख़बर" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 12:29.1 | बेटे | Person rises from the map: Porus का बेटा (PORUS'S SON) [GPT 48 (Porus's son (portrait card))] | rises out of the map (0.7 s) |  |
| 12:29.9 | दो | Tape label: 2,000 घुड़सवार · 120 रथ (SENT NORTH TO MEET HIM) | tape wipe (8 f) | tape rip |
| 12:35.1 | कीचड़ | Veo clip V23: the chariots sink in the mud (AI video) | in: dive · out: dive |  |
| 12:37.4 | धँस | Big type: "रथ कीचड़ में धँसे" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 12:38.5 | इस | Person rises from the map: Porus का बेटा (KILLED IN THE FIGHT) [GPT 48 (Porus's son (portrait card))] | rises out of the map (0.7 s) | whoosh |

**Beds:** march

### Scene 53 · 12:41.3–12:52.3 (11.0 s) · Porus ka sabse mushkil faisla

**VO:** अब Porus के सामने सबसे मुश्किल फ़ैसला है। पीछे Craterus की सेना, सामने सिकंदर। Porus कुछ हाथी पीछे छोड़ता है, और बाकी सेना लेकर सिकंदर की तरफ़ बढ़ता है।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 12:41.4 | अब | 73.660, 32.900 | 75 | 121 | 34° | io | the Jhelum (Hydaspes) | hydaspes |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 12:43.0 | मुश्किल | Big type: "सबसे मुश्किल फ़ैसला" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 12:49.8 | बाकी | Big type: "Porus सिकंदर की तरफ़ बढ़ा" | slam (5 f from 1.4x) | whoosh, stamp hit |

### Scene 54 · 12:52.3–13:07.7 (15.4 s) · Haathiyon ki deewar, burj jaisi

**VO:** एक समतल, रेतीली ज़मीन चुनता है। और सबसे आगे, करीब तीस-तीस मीटर के फ़ासले पर, हाथी खड़े करता है। Greek लेखक लिखते हैं, दूर से Porus की सेना ऐसी लग रही थी, जैसे किसी शहर की दीवार हो, और हाथी उसके बुर्ज।

**Code:** `src/alexander/full/C12.tsx`, scenes 54–60 · fills: Porus's kingdom (Porus green #1FA05A); Porus's enlarged kingdom (Porus green #1FA05A) · India's official boundary drawn · 3 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 12:52.3 | है। | 73.670, 32.880 | 70 | 113 | 34° | lin | the Jhelum (Hydaspes) | hydaspes |
| 12:52.3 | है। | 73.670, 32.880 | 70 | 113 | 34° | io | the Jhelum (Hydaspes) | hydaspes |
| 12:53.1 | समतल, | 73.725, 32.862 | 17 | 27 | 34° | io | the Jhelum (Hydaspes) | hydaspes |
| 12:58.6 | खड़े | 73.725, 32.862 | 15 | 24 | 32° | lin | the Jhelum (Hydaspes) | hydaspes |
| 13:07.1 | बुर्ज। | 73.725, 32.862 | 14 | 23 | 30° | lin | the Jhelum (Hydaspes) | hydaspes |

**Assets:** V24 (the wall of elephants)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 12:52.6 | समतल, | Map label: समतल, रेतीली ज़मीन (FLAT, SANDY GROUND) | fade + scale 0.9 to 1 | armor |
| 12:52.6 | समतल, | Army tokens | pop | armor |
| 12:58.1 | पर, | Tape label: सबसे आगे, हर ~30 मीटर पर एक हाथी (ELEPHANTS ACROSS THE FRONT, ~30 M APART) | tape wipe (8 f) | tape rip |
| 12:59.7 | Greek | Veo clip V24: the wall of elephants (AI video) | in: dive · out: dive | tape rip |
| 12:59.8 | Greek | Tape label: Greek लेखक लिखते हैं (ARRIAN, CURTIUS) | tape wipe (8 f) | tape rip, elephant trumpet |
| 13:04.8 | दीवार | Big type: "जैसे शहर की दीवार" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 13:06.9 | बुर्ज। | Big type: "और हाथी उसके बुर्ज" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** stomp, march, battle

### Scene 55 · 13:07.7–13:25.0 (17.3 s) · Coenus ka gheraa, Phalanx haathiyon se bhidi

**VO:** सिकंदर हाथियों के सामने सीधे नहीं जाता। पहले अपने घुड़सवारों से Porus की cavalry पर हमला करता है, और उसका जनरल Coenus पीछे से घेर लेता है। फिर Phalanx हाथियों से भिड़ती है। और यहाँ पहली बार दुनिया की सबसे ताक़तवर सेना को समझ आता है कि भारत क्या है।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 13:12.6 | हमला | 73.722, 32.862 | 21 | 34 | 32° | io | the Jhelum (Hydaspes) | hydaspes |
| 13:18.0 | भिड़ती | 73.725, 32.864 | 16 | 26 | 28° | io | the Jhelum (Hydaspes) | hydaspes |
| 13:21.7 | ताक़तवर | 73.725, 32.865 | 15 | 24 | 26° | lin | the Jhelum (Hydaspes) | hydaspes |
| 13:24.4 | क्या | 73.725, 32.866 | 14 | 23 | 24° | io | the Jhelum (Hydaspes) | hydaspes |

**Assets:** 49 (Coenus (portrait card))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 13:09.4 | नहीं | Big type: "हाथियों के सामने सीधे नहीं" | slam (5 f from 1.4x) | whoosh, stamp hit, elephant trumpet |
| 13:12.1 | cavalry | Tape label: पहले Porus की cavalry पर हमला (FIRST, PORUS'S HORSE) | tape wipe (8 f) | tape rip |
| 13:14.4 | Coenus | Person rises from the map: Coenus (CLOSES FROM BEHIND) [GPT 49 (Coenus (portrait card))] | rises out of the map (0.7 s) |  |
| 13:18.0 | भिड़ती | Big type: "Phalanx बनाम हाथी" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 13:18.0 | भिड़ती | White flash | 11 f | whoosh, stamp hit |
| 13:20.3 | दुनिया | Words land one by one: "दुनिया की सबसे ताक़तवर सेना" | word by word |  |
| 13:23.6 | भारत | Big type: "समझ आया: भारत क्या है" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** battle

### Scene 56 · 13:25.0–13:39.5 (14.6 s) · Haathiyon ka kahar

**VO:** हाथी कतारों को कुचलते हैं, सैनिकों को सूँड़ में उठाकर ज़मीन पर पटकते हैं। मक़दूनी महावतों पर तीर चलाते हैं, कुल्हाड़ियों से हाथियों की सूँड़ पर वार करते हैं। घायल हाथी बेक़ाबू होकर दोनों तरफ़ के सैनिकों को रौंदने लगते हैं।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 13:25.1 | हाथी | 73.725, 32.866 | 14 | 23 | 24° | hold | the Jhelum (Hydaspes) | hydaspes |
| 13:29.9 | हैं। | 73.725, 32.865 | 15 | 24 | 28° | io | the Jhelum (Hydaspes) | hydaspes |

**Assets:** V25 (elephants against the pike wall), V25-M

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 13:25.1 | हाथी | Veo clip V25: elephants against the pike wall (AI video) | in: dive · out: dive | low boom, elephant trumpet |
| 13:25.1 | हाथी | Veo MORPH V25-M: the map dives and turns into clip V25 (elephants against the pike wall) | Veo morph | low boom, elephant trumpet |
| 13:26.3 | कुचलते | Big type: "कतारें कुचलते हाथी" | slam (5 f from 1.4x) | whoosh, stamp hit, swords |
| 13:27.8 | सूँड़ | Big type: "सूँड़ में उठाकर पटकते" | slam (5 f from 1.4x) | whoosh, elephant trumpet, stamp hit, stomp |
| 13:30.1 | मक़दूनी | Big type: "महावतों पर तीर" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 13:32.4 | कुल्हाड़ियों | Big type: "कुल्हाड़ी से सूँड़ पर वार" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 13:35.3 | घायल | Big type: "घायल हाथी बेक़ाबू" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 13:37.0 | दोनों | Big type: "दोनों तरफ़ के सैनिक रौंदे" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** battle

### Scene 57 · 13:39.5–13:56.8 (17.3 s) · Arrian: Porus Darius ki tarah bhaaga nahi

**VO:** और इस पूरी लड़ाई में Porus क्या करता है? Arrian, जो सिकंदर की तारीफ़ में किताब लिख रहे थे, ख़ुद लिखते हैं, Porus, Darius की तरह भागा नहीं। जब तक उसकी सेना का एक भी हिस्सा लड़ रहा था, वो अपने हाथी पर डटा रहा। दाएँ कंधे में घाव लगने के बाद ही उसने हाथी मोड़ा।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 13:39.5 | हैं। | 73.725, 32.864 | 16 | 26 | 30° | lin | the Jhelum (Hydaspes) | hydaspes |
| 13:45.8 | Porus, | 73.728, 32.861 | 12 | 19 | 32° | io | the Jhelum (Hydaspes) | hydaspes |

**Assets:** 50 (the battlefield late in the day (plate)), 51 (Porus on his elephant, wounded and upright (hero cut-out)), 52 (broken pikes, shields and arrows (foreground layer))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 13:40.8 | Porus | Big type: "और Porus क्या करता है?" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 13:41.9 | Arrian, | Card: Arrian: सिकंदर का प्रशंसक (ARRIAN · ANABASIS V) | drops in (8 f) | paper flick |
| 13:44.9 | लिखते | Tape label: फिर भी ख़ुद लिखते हैं: (AND EVEN HE WRITES) | tape wipe (8 f) | tape rip |
| 13:45.7 | Porus, | 2.5D shot: 50 (the battlefield late in the day (plate)) + 51 (Porus on his elephant, wounded and upright (hero cut-out)) + 52 (broken pikes, shields and arrows (foreground layer)), smoke | in: popup · out: fold | whoosh, page turn |
| 13:45.8 | Porus, | Words land one by one: "Porus, Darius की तरह भागा नहीं" | word by word (0.2 s each) | whoosh, page turn |
| 13:52.2 | डटा | Big type: "अपने हाथी पर डटा रहा" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 13:52.8 | दाएँ | Tape label: दाएँ कंधे में घाव के बाद ही हाथी मोड़ा (ONLY AFTER A WOUND IN THE RIGHT SHOULDER) | tape wipe (8 f) | tape rip |

**Beds:** fire

### Scene 58 · 13:56.8–14:15.1 (18.3 s) · Ghayal Porus ne Ambhi par haathi moda

**VO:** सिकंदर Porus के पास Ambhi को भेजता है, हथियार डालने का संदेश लेकर। और Porus, घायल होने के बावजूद, Ambhi को देखते ही उस पर भाला चलाने के लिए हाथी मोड़ देता है। सोचिए, Porus को सिकंदर से इतनी नफ़रत नहीं थी, जितनी अपने ही देश के उस राजा से, जो दुश्मन के साथ खड़ा था।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 13:57.8 | पास | 73.726, 32.866 | 16 | 26 | 32° | io | the Jhelum (Hydaspes) | hydaspes |
| 14:08.0 | सोचिए, | 73.726, 32.864 | 17 | 27 | 32° | lin | the Jhelum (Hydaspes) | hydaspes |

**Assets:** 39 (Ambhi (portrait card)), 50 (the battlefield late in the day (plate)), 53 (Ambhi rides up with the message (cut-out)), 54 (Porus turns his elephant on Ambhi (hero cut-out)), A01 (Alexander at 30, in India), 55 (the field at sunset (plate)), 57 (Alexander looks up at Porus (cut-out)), 56 (Porus stands before Alexander (hero cut-out))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 13:58.0 | Ambhi | Person rises from the map: आम्भी, तक्षशिला (SENT WITH THE MESSAGE) [GPT 39 (Ambhi (portrait card))] | rises out of the map (0.7 s) |  |
| 13:59.3 | हथियार | Tape label: संदेश: हथियार डाल दो (SURRENDER) | tape wipe (8 f) | tape rip |
| 14:03.8 | Ambhi | 2.5D shot: 50 (the battlefield late in the day (plate)) + 53 (Ambhi rides up with the message (cut-out)) + 54 (Porus turns his elephant on Ambhi (hero cut-out)), dust | in: popup · out: fold | whoosh, page turn |
| 14:05.5 | भाला | Big type: "घायल, फिर भी Ambhi पर भाला" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 14:09.2 | सिकंदर | Person rises from the map: सिकंदर (THE INVADER) [GPT A01 (Alexander at 30, in India)] | rises out of the map (0.7 s) |  |
| 14:10.3 | नफ़रत | Big type: "सिकंदर से इतनी नफ़रत नहीं" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 14:11.2 | जितनी | Big type: "जितनी अपने ही देश के उस राजा से" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 14:12.7 | राजा | Person rises from the map: आम्भी (STOOD WITH THE ENEMY) [GPT 39 (Ambhi (portrait card))] | rises out of the map (0.7 s) |  |
| 14:15.0 | था। | 2.5D shot: 55 (the field at sunset (plate)) + 57 (Alexander looks up at Porus (cut-out)) + 56 (Porus stands before Alexander (hero cut-out)), dust | in: popup · out: fold | whoosh, page turn |

**Beds:** wind

### Scene 59 · 14:15.1–14:31.2 (16.2 s) · 'Jaisa ek raja doosre raja ke saath'

**VO:** फिर सिकंदर ख़ुद आगे आता है। Greek लेखक लिखते हैं कि Porus बहुत लंबे-चौड़े थे, करीब सवा दो मीटर। सिकंदर पूछता है, बताओ, तुम्हारे साथ कैसा व्यवहार किया जाए? और Porus का जवाब, वैसा, जैसा एक राजा दूसरे राजा के साथ करता है।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 14:30.1 | राजा | 73.900, 32.500 | 600 | 972 | 28° | io | Porus's kingdom | punjab (fading in, 4%) |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 14:17.0 | Greek | Tape label: Porus: बहुत लंबे-चौड़े (GREEK WRITERS: A VERY TALL MAN) | tape wipe (8 f) | tape rip |
| 14:23.6 | बताओ, | Words land one by one: "बताओ, तुम्हारे साथ कैसा व्यवहार किया जाए?" | word by word (0.2 s each) |  |
| 14:27.7 | वैसा, | Words land one by one: "वैसा, जैसा एक राजा दूसरे राजा के साथ करता है।" | word by word (0.2 s each) |  |

**Beds:** wind

### Scene 60 · 14:31.2–14:48.8 (17.5 s) · Raaj waapas, aur bada karke

**VO:** और इस जवाब का असर देखिए। सिकंदर Porus को उसका राज्य वापस देता है, और उसमें और इलाक़े जोड़ देता है। सोचिए, जिस सिकंदर ने Thebes को मिट्टी में मिला दिया था, Persia का महल जला दिया था, वो भारत के एक राजा को उसका राज वापस दे रहा है, और बड़ा करके।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 14:34.9 | राज्य | 73.700, 32.400 | 820 | 1,329 | 26° | io | Porus's kingdom | indus (fading in, 66%) |
| 14:37.6 | जोड़ | 74.200, 32.200 | 1500 | 2,437 | 24° | io | Porus's kingdom | india |
| 14:38.4 | सोचिए, | 74.200, 32.200 | 1450 | 2,356 | 24° | lin | Porus's kingdom | india |
| 14:43.9 | वो | 74.100, 32.250 | 1300 | 2,111 | 24° | io | Porus's kingdom | india |

**Assets:** V08 (Thebes in ruins at dusk), V15 (Persepolis burns at night), P01 (Porus)

**Highlights:** 14:34.8 Highlight: Porus's kingdom in Porus green #1FA05A, wipes in from around Porus's kingdom (73.6, 32.4) over 0.9 s; 14:37.1 Highlight: Porus's enlarged kingdom in Porus green #1FA05A, wipes in from around Porus's kingdom (73.8, 32.3) over 1 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 14:32.2 | असर | Big type: "इस जवाब का असर" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 14:34.8 | राज्य | Highlight: Porus's kingdom in Porus green #1FA05A, wipes in from around Porus's kingdom (73.6, 32.4) over 0.9 s | wipe from centre | whoosh, stamp hit |
| 14:34.9 | राज्य | Map label: Porus का राज्य (RETURNED) | fade + scale 0.9 to 1 | whoosh, stamp hit |
| 14:35.2 | वापस | Big type: "राज्य वापस" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 14:37.1 | इलाक़े | Highlight: Porus's enlarged kingdom in Porus green #1FA05A, wipes in from around Porus's kingdom (73.8, 32.3) over 1 s | wipe from centre | whoosh, stamp hit |
| 14:37.2 | इलाक़े | Map label: + और इलाक़े (AND MORE LAND ADDED) | fade + scale 0.9 to 1 | whoosh, stamp hit |
| 14:37.2 | इलाक़े | Big type: "और इलाक़े जोड़े" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 14:40.0 | Thebes | Veo clip V08: Thebes in ruins at dusk (AI video) | in: dive · out: cut | whoosh, stamp hit |
| 14:40.1 | Thebes | Big type: "Thebes: मिट्टी में" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 14:42.0 | Persia | Veo clip V15: Persepolis burns at night (AI video) | in: cut · out: dive | whoosh, stamp hit |
| 14:42.1 | Persia | Big type: "Persia का महल: जला" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 14:44.0 | भारत | Person rises from the map: पोरस (KING OF THE PAURAVAS) [GPT P01 (Porus)] | rises out of the map (0.7 s) | whoosh, stamp hit |
| 14:44.1 | भारत | Big type: "भारत के एक राजा को" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 14:47.7 | बड़ा | Big type: "राज वापस, और बड़ा करके" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** fire, wind

### Scene 61 · 14:48.8–15:03.6 (14.8 s) · Bucephalus ki maut, Bucephala shahar

**VO:** और इसी लड़ाई के बाद, Plutarch के मुताबिक़ ज़्यादातर लेखक कहते हैं घावों की वजह से, Bucephalus दम तोड़ देता है। वही घोड़ा, जो Pella से चला था। सिकंदर उसकी याद में Jhelum के किनारे एक शहर बसाता है, Bucephala।

**Code:** `src/alexander/full/C13.tsx`, scenes 61–66 · fills: Porus's kingdom (Porus green #1FA05A); Alexander's gains in the Punjab (Macedon gold #E8B43A); the Nanda Empire (Nanda saffron-brown #B5561D) · rivers drawn: Jhelum, Indus, Chenab, Ravi, Beas, Sutlej, Ganges, Yamuna, Son · India's official boundary drawn

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 14:48.8 | करके। | 74.100, 32.250 | 1250 | 2,030 | 24° | lin | Porus's kingdom | india |
| 14:48.8 | करके। | 74.100, 32.250 | 1250 | 2,030 | 24° | io | Porus's kingdom | india |
| 14:50.4 | Plutarch | 73.900, 32.600 | 420 | 679 | 32° | io | Porus's kingdom | punjab (fading in, 63%) |
| 14:54.0 | से, | 73.740, 32.930 | 95 | 153 | 40° | io | the Jhelum (Hydaspes) | hydaspes (fading in, 76%) |
| 14:59.0 | सिकंदर | 73.740, 32.930 | 90 | 145 | 40° | lin | the Jhelum (Hydaspes) | hydaspes (fading in, 82%) |
| 15:01.7 | शहर | 73.730, 32.930 | 60 | 97 | 42° | io | the Jhelum (Hydaspes) | hydaspes |

**Assets:** 10 (Bucephalus rearing in fear (cut-out)), 58 (Bucephalus dies by the Jhelum (plate))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 14:50.0 | Plutarch | Card: Plutarch और ज़्यादातर लेखक (PLUTARCH, LIFE OF ALEXANDER 61) | drops in (8 f) | whinny, paper flick |
| 14:52.8 | हैं | Pin: Jhelum का किनारा (THE BATTLEFIELD BANK) | pop | tap |
| 14:52.9 | घावों | Medallion: 10 (Bucephalus rearing in fear (cut-out)) | pop | tap |
| 14:54.1 | Bucephalus | 2.5D shot: 58 (Bucephalus dies by the Jhelum (plate)), dust | in: popup · out: fold | whoosh, page turn |
| 14:54.9 | दम | Big type: "घावों से दम तोड़ देता है" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 14:56.3 | वही | Tape label: वही घोड़ा, जो Pella से चला था (THE SAME HORSE THAT LEFT PELLA) | tape wipe (8 f) | tape rip |
| 14:59.9 | याद | Tape label: उसकी याद में, एक शहर (A CITY IN HIS MEMORY) | tape wipe (8 f) | tape rip |
| 15:01.5 | एक | Pin: Bucephala (NEAR TODAY'S JHELUM · EXACT SITE UNKNOWN) | pop | tap |
| 15:02.9 | Bucephala। | Big type: "Bucephala" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** wind

## 11. हौसला टूट गया

### Scene 62 · 15:03.6–15:28.1 (24.5 s) · Plutarch: is ladaai ne hausla tod diya

**VO:** अब असली बात। Greek लेखक अपनी तरफ़ के नुक़सान बहुत कम बताते हैं। पर उसके बाद जो हुआ, वो कुछ और ही कहानी कहता है। Plutarch साफ़ लिखते हैं, Porus के साथ इस लड़ाई ने मक़दूनियों का हौसला तोड़ दिया, और उन्हें भारत में आगे बढ़ने से रोक दिया। क्योंकि Porus के पास सिर्फ़ बीस हज़ार पैदल और दो हज़ार घुड़सवार थे, और उसे पीछे धकेलने में ही उनकी ये हालत हो गई थी।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 15:03.6 | Bucephala। | 73.730, 32.930 | 58 | 93 | 42° | lin | the Jhelum (Hydaspes) | hydaspes |
| 15:05.2 | बात। | 73.600, 32.700 | 520 | 840 | 30° | io | the Jhelum (Hydaspes) | punjab (fading in, 30%) |
| 15:12.3 | Plutarch | 73.600, 32.700 | 480 | 776 | 30° | lin | the Jhelum (Hydaspes) | punjab (fading in, 43%) |
| 15:20.5 | क्योंकि | 73.500, 32.600 | 650 | 1,051 | 30° | io | Porus's kingdom | indus (fading in, 94%) |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 15:04.2 | असली | Big type: "अब असली बात" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 15:05.4 | Greek | Card: Greek लेखक: अपना नुक़सान 'बहुत कम' (THE GREEK ACCOUNTS: 'FEW LOSSES') | drops in (8 f) | paper flick |
| 15:10.3 | कुछ | Tape label: पर उसके बाद जो हुआ... (BUT WHAT HAPPENED NEXT) | tape wipe (8 f) | tape rip |
| 15:12.1 | Plutarch | Source card (torn paper, quote highlights word by word) | push-in, words marked | paper slide, quill |
| 15:20.5 | क्योंकि | Army tokens | pop | armor |
| 15:20.6 | Porus | Map label: Porus का राज्य (THE PAURAVA KINGDOM) | fade + scale 0.9 to 1 | armor |
| 15:21.5 | सिर्फ़ | Tape label: Porus के पास सिर्फ़ (ALL PORUS HAD (PLUTARCH)) | tape wipe (8 f) | tape rip |
| 15:21.9 | बीस | Counter rolls to 20,000 पैदल | odometer roll (0.8 s) | ticking counter |
| 15:23.4 | दो | Counter rolls to 2,000 घुड़सवार | odometer roll (0.8 s) | ticking counter |
| 15:25.7 | धकेलने | Big type: "पीछे धकेलने में ही ये हालत" | slam (5 f from 1.4x) | whoosh, stamp hit |

### Scene 63 · 15:28.1–15:53.0 (24.9 s) · Ganga ke paar Nanda sena: 200 vs 6,000 haathi

**VO:** तो आगे Ganga के उस पार क्या था? Plutarch लिखते हैं, वहाँ Gangaridai और Prasii के राजा, यानी Magadha का Nanda साम्राज्य, दो लाख पैदल, अस्सी हज़ार घुड़सवार, आठ हज़ार रथ, और छह हज़ार हाथियों के साथ इंतज़ार कर रहे थे। अब मक़दूनी सैनिकों ने हिसाब लगाया। अगर दो सौ हाथियों वाले एक राजा से लड़ने में ये हाल हुआ, तो छह हज़ार हाथियों से लड़ने में क्या होगा?

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 15:28.1 | थी। | 73.500, 32.600 | 620 | 1,003 | 30° | lin | Porus's kingdom | indus (fading in, 99%) |
| 15:29.2 | Ganga | 82.500, 26.600 | 1250 | 2,146 | 28° | whip | Ganga Plain | ganga (fading in, 98%) |
| 15:34.6 | Magadha | 84.300, 25.800 | 850 | 1,469 | 32° | io | Pataliputra | ganga |
| 15:42.2 | इंतज़ार | 84.600, 25.700 | 760 | 1,315 | 34° | lin | Pataliputra | ganga |
| 15:43.9 | मक़दूनी | 80.000, 28.400 | 1500 | 2,533 | 26° | io | Delhi | ganga (fading in, 77%) |

**Assets:** V02 (the Nanda army with its elephants)

**Highlights:** 15:35.1 Highlight: the Nanda Empire in Nanda saffron-brown #B5561D, wipes in from around Pataliputra (85.14, 25.6) over 0.8 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 15:29.2 | Ganga | Map label: गंगा (GANGA) | fade + scale 0.9 to 1 | whoosh |
| 15:29.9 | पार | Big type: "गंगा के उस पार क्या था?" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 15:32.4 | Gangaridai | Tape label: Gangaridai और Prasii के राजा (PLUTARCH, LIFE OF ALEXANDER 62) | tape wipe (8 f) | tape rip |
| 15:34.4 | यानी | Pin: पाटलिपुत्र (PATALIPUTRA · MAGADHA) | pop | tap |
| 15:35.1 | Nanda | Highlight: the Nanda Empire in Nanda saffron-brown #B5561D, wipes in from around Pataliputra (85.14, 25.6) over 0.8 s | wipe from centre | whoosh |
| 15:35.2 | Nanda | Map label: नंद साम्राज्य (NANDA EMPIRE) | fade + scale 0.9 to 1 | whoosh |
| 15:42.1 | इंतज़ार | Veo clip V02: the Nanda army with its elephants (AI video) | in: dive · out: dive | tape rip |
| 15:42.3 | इंतज़ार | Tape label: नंद साम्राज्य की सेना (THE NANDA ARMY · MAGADHA) | tape wipe (8 f) | tape rip |
| 15:45.0 | हिसाब | Tape label: मक़दूनी सैनिकों का हिसाब (THE SOLDIERS DO THE SUM · 1 ICON = 50 ELEPHANTS) | tape wipe (8 f) | tape rip |
| 15:51.7 | क्या | Big type: "तो क्या होगा?" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** elephant trumpet, drum

### Scene 64 · 15:53.0–16:12.1 (19.1 s) · 326 BC Beas: 70 din baarish, 8 saal ghar se door

**VO:** तीन सौ छब्बीस ईसा पूर्व, बारिश का मौसम। सेना Beas नदी पहुँचती है, Greeks इसे Hyphasis कहते थे। सैनिक करीब आठ साल से घर से दूर हैं। Diodorus लिखते हैं कि सत्तर दिन तक लगातार बारिश होती रही। कपड़े फट चुके थे, घोड़ों के खुर घिस चुके थे, हथियार कुंद हो चुके थे।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 15:53.0 | होगा? | 80.000, 28.400 | 1450 | 2,449 | 26° | lin | Delhi | ganga (fading in, 81%) |
| 15:56.5 | Beas | 74.950, 31.500 | 180 | 295 | 42° | io | the Beas camp | punjab |
| 16:00.0 | सैनिक | 74.950, 31.500 | 165 | 270 | 43° | lin | the Beas camp | punjab |
| 16:01.3 | आठ | 48.700, 34.500 | 3900 | 6,171 | 20° | io | the whole map | persia (fading in, 41%) |
| 16:02.8 | हैं। | 48.700, 34.500 | 3750 | 5,934 | 20° | lin | the whole map | persia (fading in, 47%) |
| 16:04.5 | सत्तर | 74.950, 31.500 | 160 | 262 | 44° | io | the Beas camp | punjab |

**Assets:** V03 (rain on the camp at the Beas)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 15:53.1 | सौ | Big type: "326 ई.पू. · बारिश का मौसम" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 15:56.5 | Beas | Map label: ब्यास नदी (BEAS · THE GREEKS' HYPHASIS) | fade + scale 0.9 to 1 | armor |
| 15:56.5 | Beas | Army tokens | pop | armor |
| 15:58.0 | Greeks | Tape label: Greeks के लिए: Hyphasis (ARRIAN, ANABASIS 5.24) | tape wipe (8 f) | tape rip |
| 16:01.1 | आठ | Big type: "~8 साल से घर से दूर" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 16:01.8 | से | Pin: घर: Pella (HOME · MACEDONIA) | pop | tap |
| 16:02.1 | से | Pin: ब्यास (THE BEAS) | pop | tap |
| 16:03.1 | Diodorus | Card: Diodorus (DIODORUS, LIBRARY 17.94) | drops in (8 f) | paper flick |
| 16:04.5 | सत्तर | Counter rolls to 70 दिन लगातार बारिश | odometer roll (0.8 s) | ticking counter |
| 16:05.4 | लगातार | Veo clip V03: rain on the camp at the Beas (AI video) | in: dive · out: dive | tap, tape rip |
| 16:05.6 | लगातार | Tape label: 70 दिन की बारिश (SEVENTY DAYS OF RAIN) | tape wipe (8 f) | tap, tape rip |

**Beds:** rain

### Scene 65 · 16:12.1–16:31.3 (19.2 s) · Coenus: 'har sainik ghar dekhna chahta hai'

**VO:** सिकंदर सेना के सामने भाषण देता है, आगे चलने के लिए। पर कोई कुछ नहीं बोलता। फिर उसका पुराना जनरल Coenus खड़ा होता है, और कहता है, महाराज, जितने लोग Greece से आपके साथ चले थे, उनमें से बहुत कम बचे हैं। हर सैनिक बस एक बार अपने माँ-बाप, बीवी-बच्चों को देखना चाहता है।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 16:12.1 | थे। | 74.950, 31.500 | 140 | 229 | 45° | lin | the Beas camp | punjab |
| 16:18.0 | फिर | 74.950, 31.500 | 120 | 196 | 46° | io | the Beas camp | punjab |

**Assets:** B01a (the camp at the Beas in the monsoon), B01c (Alexander facing them), B01b (the soldiers, from behind), 60 (Coenus steps out of the ranks in the rain (hero cut-out))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 16:13.4 | सामने | 2.5D shot: B01a (the camp at the Beas in the monsoon) + B01c (Alexander facing them) + B01b (the soldiers, from behind), rain | in: popup · out: fold | whoosh, page turn, tape rip |
| 16:13.6 | भाषण | Tape label: आगे चलने के लिए भाषण (A SPEECH: MARCH ON) | tape wipe (8 f) | page turn, tape rip |
| 16:16.3 | कोई | Words land one by one: "कोई कुछ नहीं बोलता" | word by word |  |
| 16:18.0 | फिर | Tape label: फिर उसका पुराना जनरल... (THEN HIS OLD GENERAL) | tape wipe (8 f) | paper slide, tape rip |
| 16:19.1 | Coenus | 2.5D shot: B01a (the camp at the Beas in the monsoon) + B01b (the soldiers, from behind) + 60 (Coenus steps out of the ranks in the rain (hero cut-out)), rain | in: popup · out: fold | whoosh, page turn |

**Beds:** rain, crowd murmur

### Scene 66 · 16:31.3–16:49.5 (18.1 s) · Teen din tambu, bure sanket: 'Waapas!'

**VO:** सिकंदर तीन दिन तक अपने तंबू में बंद रहता है, इस उम्मीद में कि सेना अपना फ़ैसला बदलेगी। पर सेना नहीं बदलती। तब वो देवताओं को बलि चढ़ाता है, और संकेत बुरे आते हैं। अब सिकंदर के पास इज़्ज़त बचाने का बहाना था। और वो हुक्म देता है। वापस!

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 16:31.3 | है। | 74.950, 31.500 | 110 | 180 | 46° | lin | the Beas camp | punjab |
| 16:37.4 | पर | 74.950, 31.500 | 130 | 213 | 45° | io | the Beas camp | punjab |
| 16:43.8 | अब | 79.500, 28.600 | 1050 | 1,770 | 28° | io | Delhi | ganga |

**Assets:** 61 (Alexander's tent at night in the rain (plate)), 62 (the sacrifice smokes black in the rain (plate))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 16:31.5 | सिकंदर | 2.5D shot: 61 (Alexander's tent at night in the rain (plate)), rain | in: popup · out: fold | whoosh, page turn |
| 16:34.6 | उम्मीद | Tape label: इस उम्मीद में कि सेना फ़ैसला बदलेगी (WAITING FOR THE ARMY TO CHANGE ITS MIND) | tape wipe (8 f) | tape rip |
| 16:38.2 | नहीं | Big type: "पर सेना नहीं बदलती" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 16:38.9 | तब | 2.5D shot: 62 (the sacrifice smokes black in the rain (plate)), rain | in: dive · out: dive |  |
| 16:39.9 | देवताओं | Tape label: देवताओं को बलि (A SACRIFICE (ARRIAN 5.28)) | tape wipe (8 f) | tape rip |
| 16:42.5 | बुरे | Big type: "संकेत: बुरे" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 16:43.8 | अब | Pin: ब्यास (BEAS · 326 BC) | pop | whoosh, tap |
| 16:44.9 | इज़्ज़त | Tape label: इज़्ज़त बचाने का बहाना (A WAY TO SAVE FACE) | tape wipe (8 f) | tape rip |
| 16:47.5 | हुक्म | Tape label: और वो हुक्म देता है: (AND HE GIVES THE ORDER) | tape wipe (8 f) | tape rip |
| 16:48.6 | वापस! | Big type: "वापस!" | slam (5 f from 1.4x) | whoosh, stamp hit, cheer |

**Beds:** rain

### Scene 67 · 16:49.5–17:13.3 (23.9 s) · 12 vediyaan aur daitya jaise hathiyaar

**VO:** जाने से पहले Beas के किनारे वो बारह बड़ी वेदियाँ बनवाता है। और Plutarch एक और मज़ेदार बात लिखते हैं। सिकंदर ने वहाँ सामान्य से बड़े हथियार, घोड़ों की ऊँची नाँदें और भारी लगामें छुड़वा दीं, ताकि आने वाली पीढ़ियों को लगे कि यहाँ कोई दैत्य जैसे लोग आए थे। मतलब, दुनिया जीतने वाले को भी भारत से लौटते वक़्त अपनी बड़ाई का सबूत बनाकर छोड़ना पड़ा।

**Code:** `src/alexander/full/C14.tsx`, scenes 67–70 · fills: India (official boundary) (saffron #FF9933); Porus's kingdom (Porus green #1FA05A); the Nanda Empire (Nanda saffron-brown #B5561D) · rivers drawn: Beas, Sutlej, Jhelum, Chenab, Ravi, Indus, Ganges, Yamuna · India's official boundary drawn · 3 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 16:49.5 | वापस! | 79.500, 28.600 | 1000 | 1,686 | 28° | lin | Delhi | ganga |
| 16:49.5 | वापस! | 79.500, 28.600 | 1000 | 1,686 | 28° | io | Delhi | ganga |
| 16:50.5 | Beas | 75.150, 31.450 | 150 | 246 | 42° | io | the Beas camp | punjab |
| 16:52.6 | वेदियाँ | 75.220, 31.450 | 85 | 139 | 44° | lin | the Beas camp | punjab |
| 16:56.5 | सिकंदर | 75.150, 31.450 | 140 | 229 | 42° | io | the Beas camp | punjab |
| 17:07.0 | मतलब, | 78.000, 26.500 | 2300 | 3,952 | 24° | io | Delhi | ganga (fading in, 12%) |

**Assets:** 63 (the twelve altars on the Beas (plate))

**Highlights:** 17:09.3 Highlight: India (official boundary) in saffron #FF9933, wipes in from around Ganga Plain (78.9, 22.5) over 0.8 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 16:50.5 | Beas | Map label: ब्यास का किनारा (THE BANK OF THE BEAS) | fade + scale 0.9 to 1 |  |
| 16:51.7 | बारह | Big type: "12 बड़ी वेदियाँ" | slam (5 f from 1.4x) | chisel, whoosh, stamp hit |
| 16:52.5 | वेदियाँ | 2.5D shot: 63 (the twelve altars on the Beas (plate)), embers | in: popup · out: fold | whoosh, page turn, chisel |
| 16:54.0 | Plutarch | Card: Plutarch: एक और मज़ेदार बात (PLUTARCH, LIFE OF ALEXANDER 62) | drops in (8 f) | paper flick |
| 17:02.7 | ताकि | Tape label: ताकि आने वाली पीढ़ियों को लगे... (SO THAT LATER GENERATIONS WOULD THINK) | tape wipe (8 f) | tape rip |
| 17:05.1 | कोई | Words land one by one: "दुनिया जीतने वाले को भी" | word by word | whoosh, stamp hit |
| 17:05.3 | दैत्य | Big type: "यहाँ दैत्य जैसे लोग आए थे" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 17:09.3 | भारत | Highlight: India (official boundary) in saffron #FF9933, wipes in from around Ganga Plain (78.9, 22.5) over 0.8 s | wipe from centre | whoosh |
| 17:10.6 | अपनी | Big type: "अपनी बड़ाई का सबूत छोड़ना पड़ा" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** fire

### Scene 68 · 17:13.3–17:29.1 (15.8 s) · Doosre sawaal ka jawaab

**VO:** तो दूसरे सवाल का जवाब ये है। सिकंदर भारत से इसलिए नहीं लौटा कि उसका मन भर गया था। वो इसलिए लौटा, क्योंकि Porus के साथ एक लड़ाई के बाद, और Ganga के पार खड़ी Nanda सेना के डर से, उसकी अपनी सेना ने आगे जाने से मना कर दिया।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 17:13.3 | पड़ा। | 78.000, 26.500 | 2200 | 3,780 | 24° | lin | Delhi | ganga (fading in, 20%) |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 17:18.1 | मन | Card: 'मन भर गया था' (NOT BECAUSE HE HAD HAD ENOUGH) | drops in (8 f) | paper flick |

## 12. जाते-जाते भी

### Scene 69 · 17:29.1–17:49.9 (20.7 s) · Malli qila: teer pasliyon me

**VO:** पर भारत से निकलना भी आसान नहीं था। सिंधु नदी के रास्ते लौटते हुए, Malli लोगों के एक क़िले पर हमले में, सिकंदर सबसे पहले दीवार पर चढ़ता है और अंदर कूद जाता है। और एक भारतीय तीर उसका कवच चीरकर पसलियों में धँस जाता है। कई इतिहासकार मानते हैं कि इस घाव से सिकंदर कभी पूरी तरह उबर नहीं पाया।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 17:29.1 | दिया। | 76.000, 27.500 | 1900 | 3,236 | 24° | lin | Delhi | ganga (fading in, 45%) |
| 17:32.2 | नदी | 72.600, 31.200 | 420 | 690 | 34° | io | Multan | punjab (fading in, 63%) |
| 17:33.9 | Malli | 71.470, 30.200 | 140 | 232 | 46° | io | Multan | punjab |
| 17:44.6 | कई | 71.470, 30.200 | 130 | 216 | 46° | lin | Multan | punjab |

**Assets:** F01a (the Malli fort wall), F01b (Alexander leaping from the wall), F01c (the arrow strikes), A01 (Alexander at 30, in India)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 17:30.6 | आसान | Big type: "निकलना भी आसान नहीं" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 17:32.0 | सिंधु | Map label: सिंधु के रास्ते (DOWN THE INDUS) | fade + scale 0.9 to 1 |  |
| 17:33.7 | हुए, | Pin: मल्ली क़िला (MALLI FORT · NEAR MULTAN) | pop | tap |
| 17:36.6 | सबसे | 2.5D shot: F01a (the Malli fort wall) + F01b (Alexander leaping from the wall), dust | in: popup · out: cut | whoosh, page turn, tape rip |
| 17:36.7 | सबसे | Tape label: सबसे पहले दीवार पर (FIRST UP THE WALL) | tape wipe (8 f) | whoosh, page turn, tape rip |
| 17:39.4 | कूद | Big type: "अंदर कूद जाता है" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 17:40.5 | एक | Words land one by one: "एक भारतीय तीर" | word by word |  |
| 17:40.6 | भारतीय | 2.5D shot: F01c (the arrow strikes) | in: cut · out: fold |  |
| 17:42.1 | कवच | Words land one by one: "कवच चीरकर पसलियों में" | word by word |  |
| 17:43.7 | धँस | White flash | 11 f | whoosh |
| 17:44.4 | है। | Medallion: A01 (Alexander at 30, in India) | pop | paper slide, tap, tape rip |
| 17:44.6 | कई | Tape label: कई इतिहासकार मानते हैं: (MANY HISTORIANS BELIEVE) | tape wipe (8 f) | paper slide, tap, tape rip |
| 17:47.6 | कभी | Big type: "कभी पूरी तरह उबर नहीं पाया" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** wind

### Scene 70 · 17:49.9–18:02.7 (12.9 s) · Gedrosia registan: 60 din

**VO:** फिर Gedrosia का रेगिस्तान, जो आज Pakistan और Iran का दक्षिणी हिस्सा है। करीब साठ दिन का सफ़र, पानी और खाने की भारी कमी। हज़ारों लोग और जानवर रास्ते में ही मर जाते हैं।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 17:49.9 | पाया। | 71.470, 30.200 | 125 | 207 | 46° | lin | Multan | punjab |
| 17:50.6 | Gedrosia | 64.000, 26.600 | 2400 | 4,120 | 26° | whip | Gedrosia | india |
| 17:53.9 | दक्षिणी | 63.500, 26.800 | 2300 | 3,942 | 28° | lin | Gedrosia | india |
| 17:55.0 | करीब | 63.500, 26.600 | 1700 | 2,919 | 30° | io | Gedrosia | india |

**Assets:** V26 (the march through the Gedrosian desert)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 17:51.1 | रेगिस्तान, | Map label: Gedrosia का रेगिस्तान (THE GEDROSIAN DESERT · MAKRAN) | fade + scale 0.9 to 1 |  |
| 17:52.4 | Pakistan | Map label: Pakistan (TODAY) | fade + scale 0.9 to 1 |  |
| 17:53.3 | Iran | Map label: Iran (TODAY) | fade + scale 0.9 to 1 |  |
| 17:54.9 | करीब | Veo clip V26: the march through the Gedrosian desert (AI video) | in: dive · out: dive |  |
| 17:55.6 | साठ | Counter rolls to 60 दिन का सफ़र | odometer roll (0.8 s) | ticking counter |
| 17:56.9 | पानी | Tape label: पानी और खाने की भारी कमी (ALMOST NO WATER, NO FOOD) | tape wipe (8 f) | tape rip |
| 17:59.2 | हज़ारों | Big type: "हज़ारों लोग और जानवर रास्ते में मरे" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** wind

## 13. 32 साल

### Scene 71 · 18:02.7–18:22.6 (19.9 s) · 323 BC Babylon: bukhaar, sainik guzarte hain

**VO:** तीन सौ तेईस ईसा पूर्व, Babylon। एक दावत के बाद सिकंदर को बुख़ार चढ़ता है, और हर दिन हालत और ख़राब होती जाती है। उसके पुराने सैनिक ज़िद करते हैं, और एक-एक करके, चुपचाप, राजा के बिस्तर के पास से गुज़रते हैं। सिकंदर बोल नहीं पाता। बस सिर उठाकर देखता है।

**Code:** `src/alexander/full/C15.tsx`, scenes 71–73 · fills: Alexander's empire (Macedon gold #E8B43A) · rivers drawn: Tigris, Euphrates, Indus · India's official boundary drawn · 1 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 18:02.7 | हैं। | 63.500, 26.600 | 1650 | 2,833 | 30° | lin | Gedrosia | india |
| 18:02.7 | हैं। | 63.500, 26.600 | 1650 | 2,833 | 30° | io | Gedrosia | india |
| 18:04.4 | Babylon। | 44.420, 32.540 | 260 | 421 | 40° | whip | Babylon | mesopotamia |
| 18:04.9 | Babylon। | 44.420, 32.540 | 200 | 324 | 42° | lin | Babylon | mesopotamia |
| 18:22.4 | है। | 44.420, 32.540 | 160 | 259 | 44° | lin | Babylon | mesopotamia |

**Assets:** V27 (Babylon at night), V28 (a single lamp in the dark room), 65 (the royal bedchamber in Babylon (plate)), 67 (the veterans file past the bed (cut-out)), 66 (Alexander in fever (hero cut-out))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 18:02.8 | तीन | Big type: "323 ई.पू. · Babylon" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 18:04.2 | पूर्व, | Pin: Babylon (323 BC) | pop | tap, whoosh |
| 18:04.8 | Babylon। | Veo clip V27: Babylon at night (AI video) | in: dive · out: cut |  |
| 18:05.6 | दावत | Tape label: एक दावत के बाद... (AFTER A FEAST) | tape wipe (8 f) | tape rip |
| 18:06.8 | को | Veo clip V28: a single lamp in the dark room (AI video) | in: cut · out: cut |  |
| 18:08.5 | हर | Tape label: हर दिन हालत और ख़राब (PLUTARCH 76 · ARRIAN 7.25) | tape wipe (8 f) | tape rip |
| 18:11.1 | उसके | 2.5D shot: 65 (the royal bedchamber in Babylon (plate)) + 67 (the veterans file past the bed (cut-out)) + 66 (Alexander in fever (hero cut-out)) | in: cut · out: fold |  |
| 18:12.4 | ज़िद | Tape label: पुराने सैनिक ज़िद करते हैं (THE VETERANS INSIST) | tape wipe (8 f) | tape rip |
| 18:14.2 | करके, | Words land one by one: "एक-एक करके, चुपचाप" | word by word |  |
| 18:19.0 | बोल | Big type: "बोल नहीं पाता" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 18:20.2 | बस | Tape label: बस सिर उठाकर देखता है (HE COULD ONLY LIFT HIS HEAD · ARRIAN 7.26) | tape wipe (8 f) | tape rip |

**Beds:** wind, fire, breath

### Scene 72 · 18:22.6–18:34.9 (12.3 s) · Sirf 32 saal me maut

**VO:** और फिर, सिर्फ़ बत्तीस साल की उम्र में, सिकंदर की मौत हो जाती है। मौत की असली वजह आज तक पक्की नहीं। ज़्यादातर इतिहासकार बीमारी मानते हैं, जैसे typhoid या malaria।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 18:23.8 | बत्तीस | 44.420, 32.540 | 150 | 243 | 44° | lin | Babylon | mesopotamia |
| 18:26.1 | मौत | 48.000, 33.500 | 4300 | 6,885 | 22° | io | the whole map | persia (fading in, 24%) |

**Assets:** A01 (Alexander at 30, in India)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 18:23.7 | बत्तीस | Medallion: A01 (Alexander at 30, in India) | pop | tap |
| 18:30.2 | ज़्यादातर | Tape label: ज़्यादातर इतिहासकार: बीमारी (MOST HISTORIANS: AN ILLNESS) | tape wipe (8 f) | tape rip |
| 18:33.0 | typhoid | Card: typhoid? (TYPHOID FEVER) | drops in (8 f) | paper flick |
| 18:34.0 | malaria। | Card: malaria? (MALARIA) | drops in (8 f) | paper flick |

**Beds:** heartbeat

### Scene 73 · 18:34.9–18:59.6 (24.7 s) · Pehle sawaal ka poora jawaab: chaar kaaran, 'sabse taaqatwar ko'

**VO:** तो पहले सवाल का पूरा जवाब। सिकंदर की जीत के चार कारण थे। Philip की सेना। भागने वाला शहंशाह। क़िस्मत। और चौथा, ख़ुद सिकंदर, जो हर लड़ाई में सबसे आगे रहता था। पर यही चौथा कारण उसकी सल्तनत को ले डूबा, क्योंकि सब कुछ एक आदमी पर टिका था। मरते वक़्त जब उससे पूछा गया कि सल्तनत किसको, तो उसने कहा, सबसे ताक़तवर को।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 18:34.9 | malaria। | 48.000, 33.500 | 4200 | 6,724 | 22° | lin | the whole map | persia (fading in, 28%) |

**Assets:** A01 (Alexander at 30, in India)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 18:44.1 | ख़ुद | Medallion: A01 (Alexander at 30, in India) | pop | tap |
| 18:45.4 | हर | Tape label: जो हर लड़ाई में सबसे आगे रहता था (ALWAYS AT THE FRONT OF EVERY BATTLE) | tape wipe (8 f) | tape rip |
| 18:50.6 | डूबा, | Big type: "यही कारण सल्तनत को ले डूबा" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 18:51.5 | सब | Tape label: सब कुछ एक आदमी पर टिका था (EVERYTHING RESTED ON ONE MAN) | tape wipe (8 f) | tape rip |
| 18:53.5 | मरते | Medallion: A01 (Alexander at 30, in India) | pop | tap |
| 18:55.7 | सल्तनत | Words land one by one: ""सल्तनत किसको?"" | word by word (0.2 s each) |  |
| 18:57.9 | सबसे | Big type: ""सबसे ताक़तवर को"" | slam (5 f from 1.4x) | whoosh, stamp hit |

## 14. सबसे ताक़तवर कौन निकला?

### Scene 74 · 18:59.6–19:14.2 (14.6 s) · Generalon ne sultanat baanti: Ptolemy, Seleucus

**VO:** उसके जनरल सल्तनत को आपस में बाँट लेते हैं, और करीब चालीस साल तक एक-दूसरे से लड़ते रहते हैं। Egypt मिलता है Ptolemy को, जिसके वंश की आख़िरी रानी होगी Cleopatra। और Asia का सबसे बड़ा हिस्सा मिलता है Seleucus को।

**Code:** `src/alexander/full/C16.tsx`, scenes 74–77 · fills: Alexander's empire (Macedon gold #E8B43A); the four successor kingdoms (each general's own colour); India (official boundary) (saffron #FF9933); the Nanda Empire (Maurya saffron #FF9933); Alexander's gains in the Punjab (Macedon gold #E8B43A) · rivers drawn: Indus, Ganges, Beas, Jhelum · India's official boundary drawn · 2 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 18:59.6 | को। | 48.000, 33.500 | 4000 | 6,404 | 22° | lin | the whole map | persia (fading in, 37%) |
| 18:59.6 | को। | 48.000, 33.500 | 4000 | 6,404 | 22° | io | the whole map | persia (fading in, 37%) |
| 19:05.7 | हैं। | 40.000, 32.500 | 3600 | 5,830 | 22° | io | the whole map | persia (fading in, 53%) |
| 19:11.0 | Asia | 50.000, 33.000 | 4000 | 6,441 | 22° | io | the whole map | persia (fading in, 37%) |

**Assets:** 68 (Ptolemy (portrait card)), 69 (Cleopatra VII, in silhouette (portrait card)), S01 (Seleucus at 55)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 18:59.8 | जनरल | Tape label: जनरल सल्तनत आपस में बाँट लेते हैं (THE GENERALS SPLIT THE EMPIRE) | tape wipe (8 f) | tape rip |
| 19:01.6 | बाँट | Map label: Cassander (MACEDON) | fade + scale 0.9 to 1 |  |
| 19:01.8 | बाँट | Map label: Lysimachus (THRACE · ANATOLIA) | fade + scale 0.9 to 1 | paper rip |
| 19:03.1 | चालीस | Big type: "~40 साल आपसी जंग" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 19:06.0 | Egypt | Map label: Egypt (PTOLEMY) | fade + scale 0.9 to 1 |  |
| 19:06.8 | Ptolemy | Person rises from the map: Ptolemy (EGYPT · 305 BC) [GPT 68 (Ptolemy (portrait card))] | rises out of the map (0.7 s) |  |
| 19:09.7 | Cleopatra। | Person rises from the map: Cleopatra (THE LAST OF THE LINE · 30 BC) [GPT 69 (Cleopatra VII, in silhouette (portrait card))] | rises out of the map (0.7 s) |  |
| 19:11.0 | Asia | Map label: Asia का सबसे बड़ा हिस्सा (SELEUCUS) | fade + scale 0.9 to 1 |  |
| 19:13.1 | Seleucus | Person rises from the map: सेल्यूकस (SELEUCUS I) [GPT S01 (Seleucus at 55)] | rises out of the map (0.7 s) |  |

### Scene 75 · 19:14.2–19:30.9 (16.7 s) · Punjab me ek jawaan: Chandragupta Maurya

**VO:** और अब कहानी फिर भारत लौटती है। Plutarch लिखते हैं कि जब सिकंदर Punjab में था, तब एक जवान ने उसे अपनी आँखों से देखा था। उस time किसी ने नहीं सोचा था कि यही जवान आगे चलकर भारत का सबसे बड़ा साम्राज्य बनाएगा। नाम था, Chandragupta Maurya।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 19:14.2 | को। | 52.000, 33.000 | 4100 | 6,602 | 22° | lin | the whole map | persia (fading in, 32%) |
| 19:15.8 | लौटती | 73.400, 32.200 | 900 | 1,462 | 30° | whip | Porus's kingdom | indus (fading in, 53%) |
| 19:19.9 | जवान | 73.400, 32.200 | 700 | 1,137 | 32° | io | Porus's kingdom | indus (fading in, 85%) |
| 19:28.9 | नाम | 78.000, 27.000 | 1800 | 3,079 | 26° | io | Delhi | ganga (fading in, 53%) |

**Assets:** 70 (the Punjab plain with a passing army (plate)), 71 (young Chandragupta watches the army (hero cut-out)), C01 (Chandragupta at 37, emperor)

**Highlights:** 19:15.5 Highlight: India (official boundary) in saffron #FF9933, wipes in from around Ganga Plain (78.9, 22.5) over 0.8 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 19:15.5 | भारत | Highlight: India (official boundary) in saffron #FF9933, wipes in from around Ganga Plain (78.9, 22.5) over 0.8 s | wipe from centre | whoosh, stamp hit |
| 19:15.6 | भारत | Big type: "कहानी फिर भारत लौटती है" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 19:16.8 | Plutarch | Card: Plutarch (LIFE OF ALEXANDER 62) | drops in (8 f) | paper flick |
| 19:19.8 | जवान | 2.5D shot: 70 (the Punjab plain with a passing army (plate)) + 71 (young Chandragupta watches the army (hero cut-out)), dust | in: popup · out: fold | whoosh, page turn, tape rip |
| 19:19.9 | जवान | Tape label: एक जवान ने सिकंदर को अपनी आँखों से देखा (A YOUNG MAN WHO SAW ALEXANDER) | tape wipe (8 f) | page turn, tape rip |
| 19:23.0 | किसी | Words land one by one: "किसी ने नहीं सोचा था कि यही जवान..." | word by word (0.2 s each) |  |
| 19:26.0 | भारत | Big type: "भारत का सबसे बड़ा साम्राज्य" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 19:28.8 | नाम | Person rises from the map: चंद्रगुप्त मौर्य (CHANDRAGUPTA MAURYA) [GPT C01 (Chandragupta at 37, emperor)] | rises out of the map (0.7 s) | paper slide |
| 19:29.7 | Chandragupta | Big type: "Chandragupta Maurya" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** wind

### Scene 76 · 19:30.9–19:45.1 (14.2 s) · Chanakya-Chandragupta ne Nanda khatam kiya

**VO:** सिकंदर के जाने के कुछ ही साल बाद, Punjab से Greek छावनियाँ हटती जाती हैं। और Chanakya के साथ मिलकर Chandragupta, Magadha के उसी Nanda साम्राज्य को ख़त्म करता है, जिसके डर से सिकंदर की सेना Beas पर रुक गई थी।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 19:30.9 | Maurya। | 73.000, 30.500 | 1300 | 2,151 | 28° | io | Multan | india |
| 19:36.1 | हैं। | 73.000, 30.500 | 1250 | 2,068 | 28° | lin | Multan | india |
| 19:38.6 | Magadha | 82.500, 26.000 | 1500 | 2,589 | 28° | io | Ganga Plain | ganga (fading in, 77%) |
| 19:42.0 | डर | 79.500, 28.200 | 1700 | 2,877 | 26° | io | Delhi | ganga (fading in, 61%) |

**Assets:** 72 (Chanakya (portrait card)), 73 (Chanakya and Chandragupta plan (plate))

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 19:31.0 | सिकंदर | Tape label: कुछ ही साल बाद: Punjab से Greek छावनियाँ हटती हैं (WITHIN A FEW YEARS THE GREEK GARRISONS ARE GONE) | tape wipe (8 f) | tape rip |
| 19:36.3 | Chanakya | Person rises from the map: चाणक्य (CHANAKYA · KAUTILYA) [GPT 72 (Chanakya (portrait card))] | rises out of the map (0.7 s) |  |
| 19:37.0 | साथ | 2.5D shot: 73 (Chanakya and Chandragupta plan (plate)), dust | in: popup · out: fold | whoosh, page turn, tape rip |
| 19:37.3 | मिलकर | Tape label: Chanakya के साथ मिलकर (CHANDRAGUPTA AND CHANAKYA) | tape wipe (8 f) | page turn, tape rip |
| 19:40.6 | ख़त्म | Big type: "नंद साम्राज्य ख़त्म" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 19:42.0 | डर | Tape label: वही Nanda, जिसके डर से सेना Beas पर रुकी थी (THE SAME NANDAS WHOSE FEAR STOPPED THE ARMY) | tape wipe (8 f) | tape rip |
| 19:43.7 | Beas | Pin: ब्यास (WHERE THE ARMY STOPPED) | pop | tap |

**Beds:** wind

### Scene 77 · 19:45.1–20:01.3 (16.2 s) · 305 BC: Seleucus ke saamne Chandragupta

**VO:** फिर आता है तीन सौ पाँच ईसा पूर्व। Seleucus, सिकंदर का वही जनरल, अपने मालिक का भारत वाला हिस्सा वापस लेने सिंधु पार करता है। पर इस बार सामने Porus नहीं, Chandragupta Maurya था। और आख़िर में Seleucus को समझौता करना पड़ता है।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 19:45.1 | थी। | 79.500, 28.200 | 1650 | 2,792 | 26° | lin | Delhi | ganga (fading in, 65%) |
| 19:47.4 | पूर्व। | 69.500, 31.000 | 1200 | 1,975 | 30° | io | Multan | indus (fading in, 4%) |
| 19:54.2 | इस | 72.000, 29.000 | 2000 | 3,359 | 26° | io | Multan | india |

**Assets:** V29 (Seleucus's army crosses the Indus), 74 (the treaty on the Indus: Chandragupta and Seleucus (plate)), G02 (clay seal)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 19:45.1 | फिर | Year scrubber (340 to 300 BC) | marker rolls |  |
| 19:47.6 | Seleucus, | Veo clip V29: Seleucus's army crosses the Indus (AI video) | in: dive · out: dive | tape rip |
| 19:47.7 | Seleucus, | Tape label: Seleucus: सिकंदर का वही जनरल (SELEUCUS, ALEXANDER'S OLD GENERAL) | tape wipe (8 f) | tape rip |
| 19:50.9 | भारत | Tape label: भारत वाला हिस्सा वापस लेने, सिंधु के पार (TO TAKE BACK THE INDIAN PROVINCES) | tape wipe (8 f) | tape rip |
| 19:52.5 | सिंधु | Map label: सिंधु (INDUS) | fade + scale 0.9 to 1 |  |
| 19:54.8 | सामने | Versus card | halves crash in (10 f) | sword clash, whoosh |
| 19:55.3 | Porus | Big type: "इस बार सामने Porus नहीं" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 19:58.0 | आख़िर | 2.5D shot: 74 (the treaty on the Indus: Chandragupta and Seleucus (plate)) | in: popup · out: fold | whoosh, page turn |
| 19:59.6 | समझौता | Stamp: G02 (clay seal) | stamp (6 f from 2.2x) | whoosh, stamp hit, tap |
| 19:59.7 | समझौता | Big type: "Seleucus को समझौता करना पड़ा" | slam (5 f from 1.4x) | whoosh, stamp hit, tap |

**Beds:** ticking counter, river, march

### Scene 78 · 20:01.3–20:13.8 (12.5 s) · Kabul, Kandahar, Baluchistan Maurya ko; badle me 500 haathi

**VO:** Strabo के मुताबिक़ Seleucus, सिंधु के पश्चिम के बड़े इलाक़े, यानी आज के Kabul, Kandahar और Baluchistan तक की ज़मीन, Maurya साम्राज्य को दे देता है। बदले में उसे मिलते हैं पाँच सौ हाथी।

**Code:** `src/alexander/full/C17.tsx`, scenes 78–82 · fills: the Maurya Empire (Maurya saffron #FF9933); Paropamisadae (Kabul) (Maurya saffron #FF9933); Arachosia (Kandahar) (Maurya saffron #FF9933); Baluchistan (Maurya saffron #FF9933); Seleucus's kingdom (Seleucus violet #7B55D6); Ptolemy's kingdom (Ptolemy teal #1FA3A3); Cassander's kingdom (Cassander blue #3B6FD8); Lysimachus's kingdom (Lysimachus pink #D0508C); the Persian Empire (Persian red #B3122E); India (official boundary) (saffron #FF9933) · rivers drawn: Indus, Ganges · India's official boundary drawn · 1 route/arrow curves

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 20:01.3 | है। | 72.000, 29.000 | 1950 | 3,275 | 26° | lin | Multan | india |
| 20:01.3 | है। | 72.000, 29.000 | 1950 | 3,275 | 26° | io | Multan | india |
| 20:02.4 | Seleucus, | 67.500, 31.000 | 1700 | 2,798 | 28° | io | Kandahar | india |
| 20:09.1 | Maurya | 69.000, 30.000 | 1900 | 3,159 | 26° | io | Multan | india |

**Assets:** V30 (five hundred elephants)

**Highlights:** 20:05.8 Highlight: Paropamisadae (Kabul) in Maurya saffron #FF9933, wipes in from around Kabul (69.2, 34.5) over 0.6 s; 20:06.5 Highlight: Arachosia (Kandahar) in Maurya saffron #FF9933, wipes in from around Kandahar (65.7, 31.6) over 0.6 s; 20:07.4 Highlight: Baluchistan in Maurya saffron #FF9933, wipes in from around Gedrosia (65, 27.5) over 0.6 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 20:01.4 | Strabo | Card: Strabo के मुताबिक़ (STRABO, GEOGRAPHY 15.2.9) | drops in (8 f) | paper slide, paper flick |
| 20:02.9 | सिंधु | Map label: सिंधु के पश्चिम (WEST OF THE INDUS) | fade + scale 0.9 to 1 |  |
| 20:05.7 | के | Pin: Kabul (PAROPAMISADAE) | pop | whoosh, tap |
| 20:05.8 | Kabul, | Highlight: Paropamisadae (Kabul) in Maurya saffron #FF9933, wipes in from around Kabul (69.2, 34.5) over 0.6 s | wipe from centre | whoosh, tap |
| 20:06.4 | Kabul, | Pin: Kandahar (ARACHOSIA) | pop | whoosh, tap |
| 20:06.5 | Kandahar | Highlight: Arachosia (Kandahar) in Maurya saffron #FF9933, wipes in from around Kandahar (65.7, 31.6) over 0.6 s | wipe from centre | whoosh, tap |
| 20:07.4 | Baluchistan | Highlight: Baluchistan in Maurya saffron #FF9933, wipes in from around Gedrosia (65, 27.5) over 0.6 s | wipe from centre | whoosh |
| 20:07.4 | Baluchistan | Map label: Baluchistan (GEDROSIA) | fade + scale 0.9 to 1 | whoosh |
| 20:09.1 | Maurya | Big type: "सब मौर्य साम्राज्य को" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 20:10.9 | बदले | Veo clip V30: five hundred elephants (AI video) | in: dive · out: dive | tape rip |
| 20:11.0 | बदले | Tape label: बदले में Seleucus को मिलते हैं... (IN RETURN) | tape wipe (8 f) | tape rip |
| 20:12.5 | पाँच | Counter rolls to 500 हाथी | odometer roll (0.8 s) | ticking counter, elephant trumpet, stomp |

**Beds:** stomp, march

### Scene 79 · 20:13.8–20:34.0 (20.2 s) · Hindu Kush ab Bharat ki seema; Megasthenes ka Pataliputra

**VO:** सोचिए। जिस Hindu Kush तक सिकंदर की सल्तनत की सीमा थी, वो सीमा अब भारत के एक साम्राज्य की थी। और Seleucus का राजदूत Megasthenes, Maurya राजधानी Pataliputra में रहकर लिखता है कि ये शहर करीब चौदह किलोमीटर लंबा था, लकड़ी की दीवार में पाँच सौ सत्तर बुर्ज और चौंसठ दरवाज़े थे।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 20:13.8 | हाथी। | 72.000, 30.500 | 2700 | 4,467 | 24° | io | the whole map | india (fading in, 90%) |
| 20:15.2 | Hindu | 70.600, 35.200 | 900 | 1,412 | 32° | io | the Hindu Kush | hindukush (fading in, 53%) |
| 20:18.9 | अब | 74.000, 30.000 | 2600 | 4,323 | 24° | io | the whole map | india (fading in, 94%) |
| 20:23.0 | Megasthenes, | 85.140, 25.600 | 320 | 554 | 40° | io | Pataliputra | magadha (fading in, 95%) |
| 20:34.0 | थे। | 85.140, 25.600 | 300 | 519 | 40° | lin | Pataliputra | pataliputra (fading in, 4%) |

**Assets:** 75 (Megasthenes (portrait card)), 76 (Pataliputra's wooden wall on the Ganga (plate)), 77 (travellers at the city gate (foreground layer)), V31 (Pataliputra's wooden walls)

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 20:13.8 | सोचिए। | Big type: "सोचिए" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 20:14.7 | जिस | Tape label: जहाँ तक सिकंदर की सल्तनत की सीमा थी... (ONCE ALEXANDER'S FRONTIER) | tape wipe (8 f) | tape rip |
| 20:15.0 | Hindu | Map label: हिंदुकुश (HINDU KUSH) | fade + scale 0.9 to 1 | tape rip |
| 20:19.2 | भारत | Big type: "अब वो सीमा भारत के एक साम्राज्य की" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 20:22.7 | Megasthenes, | Person rises from the map: Megasthenes (SELEUCUS'S AMBASSADOR) [GPT 75 (Megasthenes (portrait card))] | rises out of the map (0.7 s) | tap |
| 20:22.8 | Megasthenes, | Pin: पाटलिपुत्र (MAURYA CAPITAL) | pop | tap |
| 20:24.7 | Pataliputra | 2.5D shot: 76 (Pataliputra's wooden wall on the Ganga (plate)) + 77 (travellers at the city gate (foreground layer)), dust | in: dive · out: cut | tape rip |
| 20:24.8 | Pataliputra | Tape label: Megasthenes लिखता है: (ARRIAN, INDICA 10 (FROM MEGASTHENES)) | tape wipe (8 f) | tape rip |
| 20:29.3 | लकड़ी | Veo clip V31: Pataliputra's wooden walls (AI video) | in: cut · out: dive |  |

**Beds:** wind, crowd murmur, river

### Scene 80 · 20:34.0–20:53.0 (18.9 s) · 301 BC Ipsus: faisla Bharat ke haathiyon ne kiya

**VO:** और यही पाँच सौ भारतीय हाथी, तीन सौ एक ईसा पूर्व में Ipsus की लड़ाई में Seleucus की तरफ़ से उतरे, और सिकंदर के जनरलों की उस आपसी जंग का फ़ैसला करने में बड़ी भूमिका निभाई। यानी सिकंदर की सल्तनत का एक बड़ा हिस्सा किसके पास जाएगा, ये फ़ैसला भारत के हाथियों ने किया।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 20:36.2 | हाथी, | 50.000, 33.000 | 5200 | 8,373 | 22° | whip | the whole map | home |
| 20:38.8 | लड़ाई | 33.200, 38.600 | 900 | 1,350 | 36° | io | Anatolia | anatolia |
| 20:39.4 | Seleucus | 33.200, 38.600 | 900 | 1,350 | 36° | hold | Anatolia | anatolia |
| 20:46.0 | यानी | 40.000, 35.500 | 3000 | 4,689 | 24° | io | the whole map | persia (fading in, 77%) |

**Assets:** V32 (the Indian elephants at Ipsus), V32-M

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 20:34.5 | पाँच | Big type: "यही 500 भारतीय हाथी" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 20:36.5 | तीन | Year scrubber (340 to 300 BC): Ipsus की लड़ाई | marker rolls |  |
| 20:39.4 | Seleucus | Veo clip V32: the Indian elephants at Ipsus (AI video) | in: dive · out: dive | low boom, tape rip, elephant trumpet |
| 20:39.4 | Seleucus | Veo MORPH V32-M: the map dives and turns into clip V32 (the Indian elephants at Ipsus) | Veo morph | low boom, tape rip, elephant trumpet |
| 20:39.5 | Seleucus | Tape label: 301 ई.पू.: Ipsus, Seleucus की तरफ़ से (IPSUS · ON SELEUCUS'S SIDE) | tape wipe (8 f) | low boom, tape rip, elephant trumpet |
| 20:41.5 | जनरलों | Tape label: सिकंदर के जनरलों की आपसी जंग (THE WAR OF ALEXANDER'S GENERALS) | tape wipe (8 f) | tape rip |
| 20:43.6 | फ़ैसला | Big type: "फ़ैसले में बड़ी भूमिका" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 20:46.0 | यानी | Pin: Ipsus (301 BC) | pop | whoosh, tape rip, tap |
| 20:46.0 | यानी | Map label: Seleucus (THE LARGEST SHARE) | fade + scale 0.9 to 1 | whoosh, tape rip, tap |
| 20:46.0 | यानी | Tape label: सल्तनत का बड़ा हिस्सा किसके पास जाएगा? (WHO GETS THE LARGEST SHARE?) | tape wipe (8 f) | whoosh, tape rip, tap |
| 20:50.4 | फ़ैसला | Big type: "फ़ैसला भारत के हाथियों ने किया" | slam (5 f from 1.4x) | whoosh, stamp hit |

**Beds:** ticking counter, battle

## Close

### Scene 81 · 20:53.0–21:08.7 (15.8 s) · Agli baar jab koi kahe, jo jeeta wahi Sikandar

**VO:** तो अगली बार जब कोई कहे, जो जीता वही सिकंदर, तो याद रखिएगा। जिस सिकंदर को दुनिया की सबसे बड़ी सल्तनत नहीं रोक पाई, उसकी सेना का हौसला भारत में टूटा। और उसके सबसे ताक़तवर जनरल को भारत के साथ समझौता करना पड़ा।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 20:53.0 | किया। | 41.000, 35.000 | 2900 | 4,561 | 24° | lin | the whole map | persia (fading in, 81%) |
| 20:57.1 | रखिएगा। | 56.000, 32.000 | 4300 | 7,001 | 22° | io | the whole map | persia (fading in, 24%) |
| 21:02.1 | का | 72.000, 28.000 | 2600 | 4,408 | 26° | io | the whole map | india (fading in, 94%) |

**Assets:** K01 (the school notebook), S01 (Seleucus at 55), C01 (Chandragupta at 37, emperor), G02 (clay seal)

**Highlights:** 21:02.9 Highlight: India (official boundary) in saffron #FF9933, wipes in from around Ganga Plain (78.9, 22.5) over 0.8 s

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| 20:53.0 | अगली | 2.5D shot: K01 (the school notebook) | in: popup · out: fold | whoosh, page turn |
| 20:56.3 | याद | Tape label: तो याद रखिएगा... (REMEMBER) | tape wipe (8 f) | tape rip |
| 20:58.3 | दुनिया | Words land one by one: "दुनिया की सबसे बड़ी सल्तनत नहीं रोक पाई" | word by word |  |
| 21:01.2 | उसकी | Big type: "उसकी सेना का हौसला भारत में टूटा" | slam (5 f from 1.4x) | whoosh, stamp hit |
| 21:02.9 | भारत | Highlight: India (official boundary) in saffron #FF9933, wipes in from around Ganga Plain (78.9, 22.5) over 0.8 s | wipe from centre | whoosh |
| 21:04.9 | ताक़तवर | Person rises from the map: सेल्यूकस (HIS STRONGEST GENERAL) [GPT S01 (Seleucus at 55)] | rises out of the map (0.7 s) |  |
| 21:06.3 | भारत | Person rises from the map: चंद्रगुप्त मौर्य (INDIA) [GPT C01 (Chandragupta at 37, emperor)] | rises out of the map (0.7 s) |  |
| 21:07.3 | समझौता | Stamp: G02 (clay seal) | stamp (6 f from 2.2x) | whoosh, stamp hit, tap |
| 21:07.3 | समझौता | Big type: "भारत के साथ समझौता" | slam (5 f from 1.4x) | whoosh, stamp hit, tap |

### Scene 82 · 21:08.7–21:18.8 (10.0 s) · Sikandar ko kisne roka? Comment me likhiye

**VO:** आपके हिसाब से सिकंदर को असल में किसने रोका? Porus ने, Nanda सेना के डर ने, या उसकी अपनी थकी हुई सेना ने? comment में लिखिए।

**Camera keys:**

| Time | On the word | Centre (lon, lat) | m/px | km across | Tilt | Move in | Near | Sharpest plate |
|---|---|---|---|---|---|---|---|---|
| 21:08.7 | पड़ा। | 70.000, 29.000 | 3000 | 5,038 | 24° | io | the whole map | india (fading in, 77%) |

**Shots:**

| Time | On the word | On screen | Move | Sound |
|---|---|---|---|---|
| | | the camera move above carries the scene | | |

