"""Shared prompt blocks for the Alexander GPT and Veo prompt files (see prompts_full.py).

Every prompt is self-contained: the blocks are pasted into each one in full, so nothing depends on a
"global style" the image model can't see. Only the blocks that fit an image go into it, so an image
with no elephants never reads about elephants.
"""

LOOK_IMG = (
    "STYLE: photoreal cinematic painting, the same look as the earlier images of this film (the R1–R5 "
    "reference sheets): realistic human proportions, real skin texture with pores, sun damage and stubble "
    "where described, real woven wool, linen and cotton, worn bronze and iron, real dust and mud where the "
    "scene has them. It reads as a still from a high-budget historical feature film. Not a cartoon, not "
    "anime, not a comic, not a 3D game render, no plastic or waxy skin, no airbrushed beauty filter, no "
    "over-sharpening, no HDR look."
)

GRADE_TAIL = (
    " Soft film-like contrast: the darkest areas keep visible detail (no crushed blacks) and bright areas "
    "roll off softly (no blown-out whites). Skin stays natural brown, olive or fair as described, never "
    "orange or grey. No teal-and-orange look, no HDR halos, no bloom or glow, no film grain, no vignette, "
    "no lens flare (I add the vignette in the edit)."
)

GRADES = {
    "day": "Natural late-morning daylight palette, slightly desaturated (about 80% of real-life "
           "saturation): sandy ochres, dusty olive greens, off-white linen and cotton, dull bronze. Warm "
           "highlights, neutral mid-tones, very slightly cool shadows.",
    "golden": "Low golden-hour palette, about 80% saturation: warm amber highlights, long soft shadows "
              "with a slight blue tint, dust glowing where the sun backlights it.",
    "dawn": "Pale dawn palette, about 75% saturation: soft peach and rose in the sky, cool blue-grey "
            "shadows, thin mist near the ground.",
    "overcast": "Grey overcast palette, about 70% saturation: muted browns, dull greens and stone "
                "greys under flat, soft, shadowless light.",
    "monsoon": "Cold monsoon palette, about 65% saturation: wet greys, mud browns, dark olive greens "
               "and faded reds; every surface wet and reflecting the grey sky.",
    "storm_night": "Night storm palette, about 50% saturation: a deep blue-grey night with a cold "
                   "blue-white key; warm orange appears only where a torch, lamp or fire is described.",
    "fire_night": "Night fire palette: dark surroundings lit by deep orange and amber firelight and red "
                  "embers; the dark areas stay a deep warm brown with visible detail, never pure black.",
    "lamp": "Oil-lamp interior palette, about 75% saturation: warm amber and honey light falling off into "
            "deep brown shadows that keep their detail.",
    "desert": "Bleached desert palette, about 60% saturation: pale ochre and bone-white sand, a hazy "
              "washed-out sky, low contrast.",
    "dusk_smoke": "Dusk-with-smoke palette, about 65% saturation: a dull orange sky seen through "
                  "grey-brown smoke, ash-grey ruins, faint ember glow.",
}


def grade(name: str) -> str:
    return "COLOUR GRADE: " + GRADES[name] + GRADE_TAIL


PERIOD = {
    "mac_inf": (
        "Macedonian phalanx infantry, 4th century BC: bronze helmets of the Phrygian type (a tall crown "
        "curving forward at the top, hinged cheek-pieces) or simple conical pilos helmets of bronze or "
        "felt; body armour of layered white linen (linothorax) or none; short wool tunics in faded red or "
        "undyed off-white; bronze greaves on some men; a SMALL round shield about 60 cm across with a "
        "bronze face, hung on a strap from the neck and left shoulder; the sarissa, a two-handed pike about "
        "6 metres long (three and a half times a man's height) with a small leaf-shaped iron head and an "
        "iron butt-spike; a short sword at the hip. Not Roman and not medieval: no large rectangular or "
        "oval body shields, no segmented plate armour, no crests running sideways, no eagle standards, no "
        "chain mail, no visored helmets, no kettle hats."
    ),
    "mac_cav": (
        "Macedonian Companion cavalry, 4th century BC: bronze Boeotian helmets (a rounded crown with a "
        "wide, flaring, folded brim), white linen cuirasses with bronze shoulder-pieces, short cloaks in "
        "purple, dark red or saffron pinned at the right shoulder, a cornel-wood lance (xyston) about 3.5 "
        "metres long with an iron point at each end, and the kopis (a single-edged, forward-curving "
        "chopping sword)."
    ),
    "horses": (
        "Horses of the period are small and stocky (about 14 hands) and unshod: no horseshoes. Bridles are "
        "plain leather with a bronze or iron bit. Riders sit on a cloth or an animal-skin saddle cloth "
        "only: no saddle frame, no saddle horn, NO STIRRUPS."
    ),
    "pers_army": (
        "Achaemenid Persian army, 4th century BC: soldiers in soft felt hoods (tiaras) whose side flaps wrap "
        "under the chin, long-sleeved knee-length tunics over trousers in purple, saffron, brown and "
        "off-white, scale-armour shirts on some, short composite bows in a combined bow-case and quiver, "
        "short spears, large rectangular wicker shields (spara), and the akinakes (a short straight sword "
        "in a scabbard hung on the right hip). No turbans, no Arab or Ottoman dress, no curved scimitars, "
        "no chain mail, no metal plate armour."
    ),
    "pers_court": (
        "Achaemenid court dress, 4th century BC: long robes with wide sleeves, trousers, soft felt tiaras or "
        "hoods tied under the chin, gold torques with animal-head ends, gold bracelets and earrings, curled "
        "beards. No turbans, no Arab, Ottoman or Mughal dress, no Islamic ornament."
    ),
    "ind_army": (
        "Indian army of the Punjab, 326 BC (as the Greek writer Arrian describes it): men in white or undyed "
        "cotton, a knee-length tunic or a dhoti with a cotton upper cloth over the shoulders, white cotton "
        "turbans wound plainly (no plumes, no jewels, no aigrettes), barefoot or in simple leather sandals, "
        "gold or ivory earrings on some; huge bamboo longbows as tall as a man with cane arrows more than a "
        "metre long; long, narrow ox-hide shields; javelins; broad, straight, two-handed swords about one "
        "metre long. No curved talwar swords, no chain mail, no metal plate armour, no gunpowder, no "
        "matchlocks, nothing from the Mughal, Rajput or medieval periods, no marks on foreheads, no "
        "religious symbols on banners or clothes."
    ),
    "ind_ele": (
        "Indian war elephants, 326 BC: a heavy cloth caparison in red and off-white with a woven geometric "
        "border over the back, a thick rope girth, small bronze bells on the edge of the cloth; a mahout "
        "sitting on the neck with an iron goad (ankus), and one or two warriors sitting on the cloth behind "
        "him with bows or javelins. NO howdah, no tower, no castle, no seat frame, no metal armour plates on "
        "the elephant; the tusks may carry plain iron caps."
    ),
    "ind_chariot": (
        "Indian chariots of the Punjab, 326 BC: a large, plain wooden car on two big spoked wheels, drawn by "
        "FOUR horses side by side, carrying up to six men (two shield-bearers, two archers, two drivers who "
        "also fight). No ornate gold, no canopy, no scythes."
    ),
    "ind_arch": (
        "Indian towns of the 4th century BC: houses of mud-brick and rough rubble stone with flat earthen "
        "roofs or thatch, wooden beams, balconies and doors, narrow lanes; town walls of mud-brick and stone "
        "with wooden palisades and gates. No stone temples, no temple towers, no stupas, no domes, no "
        "pointed arches, no minarets, no Mughal or Rajput forts, no glass windows."
    ),
    "greek_arch": (
        "Macedonian and Greek architecture of the 4th century BC: Doric stone columns coated in white "
        "stucco, red terracotta roof tiles, walls of stone and mud-brick plastered white or ochre, "
        "pebble-mosaic floors, painted wooden doors. No Roman arches, no domes, no concrete, no glass "
        "windows."
    ),
    "pers_arch": (
        "Achaemenid Persian architecture: Persepolis-style halls of tall, slender, fluted stone columns "
        "crowned with double-bull capitals, cedar roof beams, grand double stone stairways carved with "
        "reliefs of tribute bearers, mud-brick walls. No domes, no pointed arches, no minarets, no blue "
        "tiled domes (Islamic architecture is more than 1,000 years later)."
    ),
    "bab_arch": (
        "Babylon in the 4th century BC: massive mud-brick walls, the Ishtar Gate faced with deep-blue glazed "
        "bricks bearing rows of yellow-and-white bulls and dragons in low relief, stepped crenellations, "
        "the stepped ziggurat Etemenanki, the Euphrates lined with date palms. No domes, no pointed arches, "
        "no minarets, no mosques."
    ),
    "general": (
        "Nothing modern and no later inventions: no stirrups, no horseshoes, no gunpowder, no steel plate "
        "armour, no glass, no paper books, no buttons, no zips, no eyeglasses, no plastic."
    ),
}

ANAT = {
    "p": (
        "Every person has exactly one head, two arms, two hands with five fingers each, and two legs; "
        "fingers wrap naturally around anything held; no extra, missing, merged or floating limbs; every "
        "weapon is held by a hand or hung on a strap, never stuck to a body; in a group every face is "
        "different (no copies)."
    ),
    "e": (
        "Every elephant is an Asian elephant (smaller rounded ears, a domed twin-lobed forehead, an arched "
        "back): exactly ONE trunk, exactly TWO tusks (one on each side of the trunk, never four, none from "
        "the forehead or cheeks), two ears, four thick legs with round flat feet, one thin tail with a tuft."
    ),
    "h": (
        "Every horse has exactly four legs with correct joints, one head, two ears, two eyes, one tail and "
        "one mane; its legs never merge with another horse's legs; the reins run from the bit to the "
        "rider's hands."
    ),
}

FACE = "an original face, not resembling any actor, celebrity, statue or famous painting"

NO_TEXT = (
    "no text of any kind: no letters, numbers, writing, inscriptions, signatures, labels, logos or "
    "watermarks anywhere; shields, banners, walls, scrolls and cloth show only plain colour or simple "
    "geometric patterns"
)
NO_COMMON = "no border or frame, no split panels, no collage, no extra people beyond those described"

F_PLATE = (
    "FORMAT: one single image, 16:9 landscape, the largest size available (3840×2160 if offered), filling "
    "the whole frame edge to edge."
)
GREY_BG = (
    "BACKGROUND: one plain, flat, evenly lit light-grey studio backdrop (about #C0C0C0), the same grey "
    "everywhere: no gradient, no floor line, no horizon, no texture and no shadow cast on it."
)
F_CUT = (
    "FORMAT: one single image, 16:9 landscape, the largest size available. " + GREY_BG + " The whole "
    "subject sits inside the frame with empty grey on every side (at least 6% of the frame); nothing "
    "touches or is cut by the frame edge. Crisp, clean edges on hair, fingers, cloth, weapons and ropes so "
    "it can be cut out. No motion blur (I add the motion in the edit)."
)
F_CARD = (
    "FORMAT: one single image, 16:9 landscape, the largest size available. A head-and-chest portrait cut "
    "off at mid-chest; the bottom of the bust may touch the bottom edge, everything else has empty grey "
    "around it. " + GREY_BG + " Crisp edges on hair and beard so it can be cut out."
)
F_PROP = (
    "FORMAT: one single image, 16:9 landscape, the largest size available. " + GREY_BG + " Each object sits "
    "fully inside the frame with empty grey around it; when there are several objects they stand well "
    "apart, not touching or overlapping. Crisp, clean edges. A soft contact shadow directly under each "
    "object is fine; no other shadows."
)


def f_ref(views: str) -> str:
    return (
        "FORMAT: one character reference sheet, 16:9 landscape, the largest size available: " + views +
        ", side by side in one row, each view separate (not overlapping), all on one plain, flat light-grey "
        "studio backdrop (about #C0C0C0) with no gradient, no floor line, no text and no labels. The same "
        "person, the same face and the same proportions in every view."
    )


# ---- Veo ----

LOOK_VEO = (
    "FORMAT: live-action cinematic footage, 16:9, the highest resolution available, 8 seconds, natural "
    "real-time motion (no slow motion, no speed ramp, no time-lapse). Photoreal, like a shot from a "
    "high-budget historical feature film on a large-format digital cinema camera. ONE continuous shot: no "
    "cuts, no dissolves, no fades to black."
)

VEO_PEOPLE = (
    "PEOPLE: only generic, unnamed soldiers and people of the period; faces small in frame, turned away, in "
    "shadow or under helmets; no close-up faces; no famous or recognisable person, no actor likeness."
)

VEO_NO = (
    "no text, titles, subtitles, captions, letters or numbers anywhere; no logos, no watermarks; no modern "
    "objects; no music"
)

VEO_GRADE_TAIL = (
    " Natural colour about 75–80% of real-life saturation, soft film-like contrast, shadows keep their "
    "detail, highlights roll off softly; no teal-and-orange look, no HDR, no bloom, no film grain, no "
    "vignette, no lens flare."
)
