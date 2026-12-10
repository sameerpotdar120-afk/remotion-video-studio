"""Write the Alexander long-form GPT and Veo prompt files (scenes 11–82), MD + TXT each.

    python3 tools/alexander/prompts_full.py

Outputs in public/alexander/: prompts_gpt.md, prompts_gpt.txt, prompts_veo.md, prompts_veo.txt.
Each prompt is complete on its own (style, format, camera, light, grade, period, anatomy, negatives),
so it can be pasted alone with nothing else in the chat.
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from prompt_blocks import (ANAT, F_CARD, F_CUT, F_PLATE, F_PROP, LOOK_IMG, LOOK_VEO, NO_COMMON, NO_TEXT,  # noqa: E402
                           PERIOD, VEO_GRADE_TAIL, VEO_NO, VEO_PEOPLE, f_ref, grade)
from prompts_gpt_data import IMAGES, REDOS, REFS  # noqa: E402
from prompts_veo_data import VEO  # noqa: E402

OUT = HERE.parents[1] / "public" / "alexander"

KIND_LABEL = {"card": "portrait card", "cut": "cut-out layer", "plate": "plate", "prop": "prop", "ref": "reference sheet"}
FMT = {"card": F_CARD, "cut": F_CUT, "plate": F_PLATE, "prop": F_PROP}


def attach_line(att: str) -> str:
    if not att:
        return ""
    names = ", ".join(a.strip() for a in att.split(","))
    return (f"ATTACH: {names}. Keep every attached person's face, build, hair, clothes and colours exactly as in "
            "the attached image(s); change only what this prompt describes.\n\n")


def accuracy(blocks: list[str]) -> str:
    if not blocks:
        return ""
    return "HISTORICAL ACCURACY: " + " ".join(PERIOD[b] for b in blocks) + "\n\n"


def anatomy(keys: list[str]) -> str:
    if not keys:
        return ""
    return "ANATOMY: " + " ".join(ANAT[k] for k in keys) + "\n\n"


def gpt_prompt(e: dict, kind: str) -> str:
    if kind == "ref":
        fmt = f_ref(e["views"])
    else:
        fmt = FMT[kind]
        if e.get("fmt_note"):
            fmt = fmt.replace("16:9 landscape", "PORTRAIT 9:16 (taller than wide)")
    return (
        attach_line(e.get("attach", "")) +
        LOOK_IMG + "\n\n" + fmt + "\n\n" +
        "SUBJECT: " + e["subject"] + "\n\n" +
        "CAMERA AND COMPOSITION: " + e["camera"] + "\n\n" +
        "LIGHTING: " + e["light"] + "\n\n" +
        grade(e["grade"]) + "\n\n" +
        accuracy(e["blocks"]) + anatomy(e["anat"]) +
        "DO NOT INCLUDE: " + e["no"] + "; " + NO_TEXT + "; " + NO_COMMON + "."
    )


def veo_prompt(v: dict) -> str:
    return (
        LOOK_VEO + "\n\n" +
        "SCENE: " + v["scene"] + "\n\n" +
        "ACTION, SECOND BY SECOND: " + " ".join(v["action"]) + "\n\n" +
        "CAMERA: " + v["camera"] + " The camera is already moving on the very first frame and is still moving "
        "on the last frame (so the shot can be cut into and out of at any point).\n\n" +
        "LIGHTING: " + v["light"] + "\n\n" +
        "COLOUR GRADE: " + v["grade"] + VEO_GRADE_TAIL + "\n\n" +
        "ATMOSPHERE: " + v["atmos"] + "\n\n" +
        accuracy(v["blocks"]) + anatomy(v["anat"]) + VEO_PEOPLE + "\n\n" +
        "DO NOT INCLUDE: " + v["no"] + "; " + VEO_NO + "."
    )


def morph_prompt(v: dict) -> str:
    return (
        "FORMAT: live-action cinematic transition, 16:9, the highest resolution available, 8 seconds, ONE "
        "continuous camera move with no cut, no dissolve and no fade.\n\n"
        "FIRST FRAME: the attached image 1, exactly as it is: " + v["map"] + ".\n"
        "LAST FRAME: the attached image 2, exactly as it is: the first frame of clip " + v["code"] + " (" +
        v["title"] + ").\n\n"
        "WHAT HAPPENS: the camera starts looking straight down at the flat map and dives toward the place where "
        "the tokens stand. 0–2 s: the map's thin lines and the colour highlight fade away; the flat grey "
        "satellite terrain starts to gain real height: hills swell, rivers and seas become real water, the ground "
        "takes on texture. 2–5 s: natural colour bleeds into the terrain from the place of the highlight "
        "outward; the small tokens rise and grow into the real people, animals and objects of the last frame, "
        "each token becoming the thing it stood for in the same spot; the camera keeps diving and starts to "
        "tilt up from looking down toward the horizon. 5–8 s: the camera settles exactly into the position, "
        "angle and lens of the last frame, and the scene is fully real, matching image 2 in every detail.\n\n"
        "CAMERA: one smooth, continuous, accelerating-then-easing dive and tilt; no shake, no spin, no "
        "zoom-burst.\n\n"
        "COLOUR GRADE: from the black-and-white map grade at the start to the colour grade of image 2 at the "
        "end, changing gradually." + VEO_GRADE_TAIL + "\n\n" +
        VEO_PEOPLE + "\n\n"
        "DO NOT INCLUDE: map lettering, labels or numbers appearing at any point; " + VEO_NO + "."
    )


def bullets(items: list[str]) -> str:
    return "\n".join(f"- {c}" for c in items)


# ---------------- GPT ----------------

GPT_HEAD = """# सिकंदर और भारत: GPT image prompts (scenes 11–82)

{n_total} images: {n_ref} new character references, {n_img} images scene by scene, and {n_redo} redos of intro images that
came back wrong. The intro's 22 images (R1–R5 and the rest) are reused; the table below says where. The Veo clips
are in `prompts_veo.md`. A plain-text copy of these prompts, one after another, is `prompts_gpt.txt`. Scene numbers
match `scenes.md`.

## How to generate (read once)

- **Paste each prompt on its own, whole.** Every prompt carries its full style, format, camera, light, colour grade,
  period details, anatomy rules and "do not include" list, so nothing depends on earlier messages. Long prompts are
  on purpose: everything the model is not told, it invents, and that is where the hallucinations came from.
- **References first.** Make R6–R11 before anything that says "ATTACH R6…". When a prompt says ATTACH, attach those
  exact image files in the same message. For R1–R5 use the files you already made.
- **Check every image before you keep it.** Each prompt has a "Check before you accept" list under it. Zoom in and
  go through it. The traps that hit the intro:
  - **Elephants:** count the tusks (exactly two). The first E02 had four. One trunk, no howdah or tower.
  - **Horses:** four legs each, no stirrups, no saddle frame, no horseshoes.
  - **Hands:** five fingers, and weapons held in a hand, not stuck to the body.
  - **Wrong period:** Roman armour on Macedonians, medieval swords and hilts (the first G03), Mughal or Rajput looks on
    Indians of 326 BC, domes or pointed arches anywhere.
  - **Writing:** fake letters on banners, shields, scrolls, maps or walls.
  - **Faces:** the same face copied across a crowd; the wrong age; Philip's blind eye on the wrong side.
  - **Cut-outs:** the background must be flat grey with nothing cut off at the edges.
  - **Light:** it must come from the side the prompt says, or the layers of one shot won't match.
- **Fixing a near miss:** reply in the same chat with "Same image, change only this: …" (for example "Same image,
  change only this: the elephant must have exactly two tusks"). Start a new chat if it gets worse.
- **Size:** the largest GPT gives. 16:9 landscape unless the prompt says portrait. I upscale to 4K.
- **Names:** save each file by its code (R6.png, 01.png … 77.png, E02.png, G03.png) and send them in batches by chapter.
  Every image is labelled "AI illustration" on screen. They stay out of git (the repo is public).

## Intro images reused (no new prompt needed)

| Code | Image | Used again in scenes |
|---|---|---|
| R1 | Alexander reference | attached to 17, 24, 57, 58, 66 |
| R2 | Porus reference | attached to 42, 48, 51, 54, 56 |
| R3 | Darius reference | attached to 27, 35 |
| R4 | Chandragupta reference | attached to 71, 73, 74 |
| R5 | Seleucus reference | attached to 74 |
| A01 | Alexander at 30 | 31, 36, 40, 43, 47, 59, 73 (name card, medallion) |
| D01 | Darius | 31, 32, 36, 37, 39, 57 (versus split) |
| P01 | Porus | 46, 47, 48, 53, 57, 59, 81 |
| S01 / C01 | Seleucus / Chandragupta | 74, 77 (versus card), 78 |
| E01 | war elephant, side | 48, 54, 63 (tokens and icon rows), attached to 51, 54 |
| F01a–c | Malli fort, the leap, the arrow | 69 |
| B01a–c | Beas camp, soldiers, Alexander | 64, 65 (with 60) |
| G01 | papyrus | every source card (Arrian, Plutarch, Diodorus, Curtius, Strabo, Megasthenes) and Darius's letter (33) |
| G02 | clay seal | 78 (stamp on 'समझौता') |
| K01 | notebook | 81 (the close, 'अगली बार') |

**Scenes with no new image:** 11–14, 20, 24, 30, 32, 40, 43, 47, 49, 53, 60, 62, 63, 68, 70, 72, 73, 80–82. They are
built from the map in code, from reused images, or from Veo clips.

---
"""


def write_gpt() -> tuple[str, str]:
    md = [GPT_HEAD.format(n_total=len(REFS) + len([i for i in IMAGES if "code" in i]) + len(REDOS),
                          n_ref=len(REFS), n_img=len([i for i in IMAGES if "code" in i]), n_redo=len(REDOS))]
    txt: list[str] = []

    md.append("## Character references (generate first; not shown on screen)\n")
    for r in REFS:
        md.append(f"### {r['code']} · {r['title']}: reference sheet\n")
        p = gpt_prompt(r, "ref")
        md.append("```\n" + p + "\n```\n")
        md.append("**Check before you accept:**\n" + bullets(r["check"]) + "\n")
        md.append(f"*Use:* {r['use']}\n")
        txt.append(f"{r['code']}\n\n{p}\n\n")

    md.append("---\n\n## Redos of intro images\n")
    for r in REDOS:
        md.append(f"### {r['code']} · scenes {r['scenes']} · {r['title']}\n")
        p = gpt_prompt(r, r["kind"])
        md.append("```\n" + p + "\n```\n")
        md.append("**Check before you accept:**\n" + bullets(r["check"]) + "\n")
        md.append(f"*Use:* {r['use']}\n")
        txt.append(f"{r['code']}\n\n{p}\n\n")

    for e in IMAGES:
        if "chapter" in e:
            md.append(f"---\n\n## {e['chapter']}\n")
            continue
        md.append(f"### {e['code']} · scene {e['scenes']} · {e['title']}: {KIND_LABEL[e['kind']]}\n")
        p = gpt_prompt(e, e["kind"])
        md.append("```\n" + p + "\n```\n")
        md.append("**Check before you accept:**\n" + bullets(e["check"]) + "\n")
        md.append(f"*Use:* {e['use']}\n")
        txt.append(f"{e['code']}\n\n{p}\n\n")
    return "\n".join(md), "\n".join(txt)


# ---------------- Veo ----------------

VEO_HEAD = """# सिकंदर और भारत: Veo prompts (scenes 11–82)

{n_live} clips ({n_a} priority A, {n_b} priority B), plus {n_m} morph transitions for the biggest moments. The intro's V01–V03
are reused: V01 (horses refuse the Jhelum) in scene 48, V02 (the Nanda army) in scene 63, V03 (the Beas camp in the
rain) in scene 64. The GPT images are in `prompts_gpt.md`. A plain-text copy of these prompts is `prompts_veo.txt`.

## How to generate (read once)

- **Paste each prompt on its own, whole.** Every prompt spells out the place, the year, the action second by second,
  the camera (lens, height, direction, speed), the light, the colour grade, the atmosphere, the period details, the
  anatomy rules and what must not appear. Long on purpose: what Veo isn't told, it invents.
- **One generation per clip, 8 seconds.** I use the best 2–5 s; the map carries the rest. If a take comes back wrong,
  redo that one only.
- **Check every clip before you keep it.** Each prompt has a "Check before you accept" list. Watch it frame by frame
  where needed: tusks (exactly two), horse legs (four, never merging), no stirrups, no Roman or medieval armour, no
  domes, no text, no recognisable face, and the camera really moving from the first frame.
- **No real people, ever.** Veo shows only generic soldiers, crowds, animals and places. Alexander, Porus, Darius and
  everyone named come only from the GPT images.
- **Priority:** A clips are needed for the edit. B clips make it richer; if credits run short, skip B first.
- **Sound is muted.** I build every sound from literal SFX, so pick "no audio" if it saves credits.
- **Morphs (7): two steps.**
  1. Generate the live clip (for example V06) now, like any other.
  2. When we build that scene, I render the exact map frame and cut the first frame out of your clip, and send you
     both stills.
  3. Then generate the morph (V06-M) with "first and last frame": image 1 = my map frame as the FIRST frame, image 2
     = the clip's first frame as the LAST frame. The morph prompt is under each morph clip.
- **Names:** save each as V04.mp4 … V32.mp4 and V06-M.mp4 etc. I remove the Gemini star with
  `tools/russia/destar.py` and label every clip "AI video" on screen. They stay out of git.

## All clips at a glance

| Clip | Scene | Priority | What | Morph |
|---|---|---|---|---|
{table}
"""


def write_veo() -> tuple[str, str]:
    clips = [v for v in VEO if "code" in v]
    rows = "\n".join(f"| {v['code']} | {v['scenes']} | {v['priority']} | {v['title']} | {'yes (' + v['code'] + '-M)' if v.get('morph') else ''} |"
                     for v in clips)
    md = [VEO_HEAD.format(n_live=len(clips), n_a=sum(v["priority"] == "A" for v in clips),
                          n_b=sum(v["priority"] == "B" for v in clips), n_m=sum(bool(v.get("morph")) for v in clips),
                          table=rows)]
    txt: list[str] = []
    for v in VEO:
        if "chapter" in v:
            md.append(f"---\n\n## {v['chapter']}\n")
            continue
        md.append(f"### {v['code']} · scene {v['scenes']} · priority {v['priority']} · {v['title']}\n")
        p = veo_prompt(v)
        md.append("```\n" + p + "\n```\n")
        md.append("**Check before you accept:**\n" + bullets(v["check"] + ["The camera is moving on the first frame.",
                                                                           "No text, no logo, no recognisable face."]) + "\n")
        md.append(f"*Use:* {v['use']}\n")
        txt.append(f"{v['code']}\n\n{p}\n\n")
        if v.get("morph"):
            m = morph_prompt(v)
            md.append(f"#### {v['code']}-M · the morph into {v['code']} (generate only after I send the two frames)\n")
            md.append("```\n" + m + "\n```\n")
            md.append("**Check before you accept:**\n" + bullets([
                "Frame 1 is exactly my map frame; the last frame is exactly the clip's first frame.",
                "No cut or dissolve: one continuous dive.",
                "No lettering appears at any point."]) + "\n")
            txt.append(f"{v['code']}-M\n\n{m}\n\n")
    return "\n".join(md), "\n".join(txt)


def write_veo_batches(size: int = 12) -> None:
    """Veo prompts in TXT batches of `size`: the live clips first, the morphs (which wait for my frames) last."""
    clips = [v for v in VEO if "code" in v]
    items = [(v["code"], veo_prompt(v)) for v in clips]
    items += [(v["code"] + "-M  (WAIT: make this only after I send the map frame and the clip's first frame)",
               morph_prompt(v)) for v in clips if v.get("morph")]
    for b in range(0, len(items), size):
        chunk = items[b:b + size]
        n = b // size + 1
        head = f"Veo prompts, batch {n} of {-(-len(items) // size)}: " + ", ".join(c.split()[0] for c, _ in chunk) + "\n\n\n"
        body = "".join(f"{code}\n\n{p}\n\n\n" for code, p in chunk)
        (OUT / f"prompts_veo_batch{n}.txt").write_text(head + body)


def main() -> None:
    gmd, gtxt = write_gpt()
    vmd, vtxt = write_veo()
    (OUT / "prompts_gpt.md").write_text(gmd)
    (OUT / "prompts_gpt.txt").write_text(gtxt)
    (OUT / "prompts_veo.md").write_text(vmd)
    (OUT / "prompts_veo.txt").write_text(vtxt)
    write_veo_batches()
    n_img = len(REFS) + len(REDOS) + len([i for i in IMAGES if "code" in i])
    clips = [v for v in VEO if "code" in v]
    print(f"GPT: {n_img} prompts; Veo: {len(clips)} clips + {sum(bool(v.get('morph')) for v in clips)} morphs")


if __name__ == "__main__":
    main()
