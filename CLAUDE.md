# NullDynasty video studio

Hindi geography and map-story Shorts (YouTube @null_dynasty, Instagram @nulldynasty), built in Remotion.

## Topics: India yes, Hindu-Muslim no (creator, Nov 17)

India topics are preferred, but never pick or angle a video on Hindu-Muslim lines (communal conflict, a ruler of one
faith over a majority of another, riots, partition violence). Hyderabad/Operation Polo was dropped for this reason.
Prefer geography, science, engineering, borders, money, people and places.

## Copyright-free sources only

Never use anything copyrighted by someone else: no Google Earth or Google Maps imagery, no Flightradar24 (or any app's)
screenshots, data or logos, no clips, music or images from reference videos. Only free sources:
EOX Sentinel-2 cloudless (CC BY 4.0, credit on screen), AWS Terrain Tiles / SRTM (open data, credit), Natural Earth
(public domain; India point-of-view edition for borders), Mixkit music (free licence), Sonniss GDC SFX (royalty-free),
Google Fonts (OFL), the creator's own GPT images, and graphics drawn in code. Credit every source that asks for it.

## House style (approved on the UK weather video)

The creator wants every future NullDynasty video made the way the UK weather Short was: same workflow, GeoLayers-style
map, Lumetri-style grade (no grain), highlight fills for every place the VO names, India's official boundary, living
motion on every frame (not only the camera), and the same sound design. The full spec is `docs/HOUSE_STYLE.md`;
start from `src/ukweather/` and the `tools/*ukweather*` scripts.

## Documentary map style (approved on Junagadh, Nov 17: use it for the next videos)

The creator approved the Junagadh v2 edit and wants the next videos edited the same way. Start from `src/junagadh/edit/`
(`Doc.tsx` holds the two pieces below) and the `tools/*junagadh*` scripts:
- Black-and-white satellite map (`grayscale(1) contrast(1.38) brightness(0.8)` on the plates), dark neutral grade with a
  strong vignette; only the highlights carry colour.
- Highlights lie FLAT on the map (`FlatHL`): colour laid onto the terrain in a hard-light layer so the relief shows
  through, a crisp white outline, a keyframed wipe-in from the centre. Never lift, extrude, float, bob or drop-shadow a
  highlight (the creator: "highlighted things can't float"). Flags may fill countries, drawn in code.
- People (anyone the VO names) rise out of their place on the map (`MapPerson`): head-and-shoulders cut-out, bottom
  fading into the map, dark halo, a white name box (Hindi name, small English line), "AI illustration".
- Render 4K 30 fps unless the creator asks otherwise. Deliver the 4K file only, no 1080p copies, and render on this
  session alone, no helper sessions (creator, Dec 3: "take your time").

Hooks (creator, Nov 17: "still messed up in the visual and narration hook"): every script and edit follows
`docs/HOOK_PLAYBOOK.md`: the known thing first, the twist inside 2.5 s, one claim, no habitual "कैसे?", frame 0 = the
payoff picture (not a title word), a change every 0.5–0.8 s to 0:03, say-show sync, and 3 hook packages with frame-0
mocks for the creator to pick before the VO is recorded.

## Compare with Nitish Rajput before every render (creator, Dec 8)

Whenever you render anything, even one frame or a test, first put our frames beside Nitish Rajput's at the same kind of
moment (big type, a number, a name label, a source clipping, a title, a transition, a person) and judge the quality
honestly. Map animation is already at his level: never compromise it. On-screen text, motion graphics and transitions
must reach his level too (the gap list and the type/motion spec are in `docs/refs/nitish_text_motion.md`). If something
is still weaker and can't be fixed in that pass, say so BEFORE rendering, never after delivering. His videos are for
study only (local, never in the repo or in our videos). Test renders may be 1080p when the creator allows it (Dec 8:
the Alexander intro re-render); finals stay 4K.

## Sound: no music (creator, Nov 26)

No background music in any video from now on. SFX only, and no generic stock packs: every sound is the literal thing the
VO or the picture shows (paper, chisel on stone, construction, a flip clock), sourced from open-source/royalty-free
libraries (Sonniss GDC, Freesound CC0, Kenney CC0) and credited. Every verbal hook gets a visual hook that lands word
for word with it.

## HyperFrames (from the next video, creator's request, Nov 1)

The creator wants the next video made with HyperFrames (HeyGen, Apache-2.0: HTML/CSS/GSAP rendered to MP4) used at full
capacity, alongside this house style. `.claude/settings.json` adds the `hyperframes` marketplace, enables
`hyperframes@hyperframes` and points it at the pre-installed headless shell (`PRODUCER_HEADLESS_SHELL_PATH`), so a cloud
session picks it up. If the plugin is not loaded, run `claude plugin marketplace add heygen-com/hyperframes` and
`claude plugin install hyperframes@hyperframes`.

- Read `/hyperframes:hyperframes` first (the render contract and the work loop), then `hyperframes-cli`,
  `hyperframes-registry` (about 450 ready blocks: transitions, kinetic type, captions, charts, maps, 3D, camera moves;
  check the catalog before hand-building any named visual), `media-use`, and `remotion-to-hyperframes` to bring the
  house style and existing Remotion parts across.
- Run the CLI through the plugin launcher, never bare `npx hyperframes`:
  `node <PLUGIN_ROOT>/skills/hyperframes/scripts/plugin-cli.mjs <command>` from the project dir. The loop: `lint`,
  `check --json` (fix every error), `snapshot` and look at the PNGs, `preview`, then `render --quality draft|looks|delivery`.
- `render` refuses to start with less than 1 GB free disk. Start the video in a fresh session, keep `/tmp` clean, and use
  render helpers for the final, as with Remotion.
- The house rules still apply: copyright-free credited sources only, India's official boundary on every map block,
  Mixkit music and Sonniss SFX (no HeyGen or AI-generated music unless the creator asks), the creator's own VO, no grain,
  loop ending.
- No paid HeyGen generation (creator, Nov 1): media-use image, image-to-video, voice and music generation need a HeyGen
  sign-in and its credits, so don't use them. Use HyperFrames for the free parts: HTML/GSAP motion, registry blocks,
  captions, grading, cutouts, local checks and render.
- Optional local tools it can use: whisper-cpp for word timing (build from source), Kokoro TTS and MusicGen (not
  needed: the VO is the creator's and the music is Mixkit).

## Editing kit (creator, Dec 1)

The full package now: GPT images and props from the creator, Veo video clips from the creator (real motion, e.g.
battles, crowds, map-to-scene morphs), and everything else built here in code (maps, outlines, fills, cut-outs,
parallax, 3D props, kinetic type, SFX). Label Veo clips "AI video" like the images. No Gemini/Veo star mark anywhere in a video (creator, Dec 2): run `tools/russia/destar.py` on every Veo clip before use (it subtracts the mark; originals stay in `orig/`). The style references are
`docs/refs/russian_empire_analysis.md` and `docs/refs/style_samples_analysis.md`.

Veo never makes real people (Napoleon, tsars, generals): they come only from the creator's GPT images, built into 2.5D
layered shots in code (cut-out layers, parallax camera, depth of field, smoke/dust/snow on top, on-screen text that
fades in word by word in the world). A GPT character reference image comes first; later images of that person attach it.

Every transition into a video or an image goes THROUGH THE MAP (creator, Dec 2: "studio style documentary"): the
tabletop board, the camera zooming into the place, then a smart change into the footage; and back out into the map
after it. No hard cuts to footage. Rotate three moves: (1) pop-up: the image/clip stands up out of its place on the
board like a pop-up book page and the camera pushes into it (folds back down on the way out); (2) dive and dissolve:
the camera dives into the place and the map's terrain melts into the image's matching ground through the scene's own
element (snow, smoke, dust, fire); (3) Veo morph for the biggest moments: we render the exact map frame as Veo's first
frame and the clip's first frame as its last frame. The only exception so far: scene 1 opens on video at frame 0 (the
hook) and exits into the map.

## Upload queue

The current topic queue is `exports/week_plan_oct12-18.md`. When the creator asks "what's next?" (usually after a render),
answer with the row marked **NEXT**: the topic plus its reference video's title and YouTube link. Then mark that row done,
move **NEXT** to the following row, and commit.

## Cartoon Animation: a separate project (on hold)

Cartoon Animation is NOT NullDynasty. The two share this repo and `node_modules` only, nothing else: no code, assets,
fonts, music, SFX or compositions. Keep it that way. Never import between them, never copy assets across, and never
register one inside the other's Root.

- Code: `src/cartoon_animation/` with its own entry point `src/cartoon_animation/index.ts` (composition `CartoonKingsGuard`).
  NullDynasty's entry point stays `src/index.ts`.
- Assets: `public/cartoon_animation/` (images, fonts, audio, SFX). Mixer: `tools/cartoon_animation/mix.py` (self-contained).
- Exports: `exports/cartoon_animation/`.
- Render: `npx remotion render src/cartoon_animation/index.ts CartoonKingsGuard out/cartoon_kingsguard.mp4 ...`

Status: on hold. Don't touch it until the creator asks. The King's Guard cut is a test only. Its script and VO belong to
the reference creator, so it must never be uploaded.
