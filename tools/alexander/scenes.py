"""Alexander: cut the full VO (1.10x timeline, 21:16) into scenes, Russia format.

Reads public/alexander/words.json and writes scenes.json, scene_words.json and scenes.md
next to it. A scene is (first paragraph, optional split word inside it, title). Paragraph
numbers in the output are 1-based like public/russia (words.json is 0-based).
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2] / "public" / "alexander"

# (paragraph (0-based), split phrase starting the scene inside that paragraph or None, title)
SCENES = [
    (0, None, "Jo jeeta wahi Sikandar, par Bharat me hausla toota"),
    (1, None, "Darius do baar bhaaga, Porus aakhir tak nahi"),
    (2, None, "Porus ke 200 haathi, ghode nadi paar karne ko taiyaar nahi"),
    (3, None, "Qile ki deewar: Bharatiya teer kavach cheerkar"),
    (4, None, "Ganga ke paar Nanda sena, 6,000 haathi"),
    (5, None, "Beas ke kinare sena: 'Bas. Ab aage nahi.'"),
    (6, None, "Seleucus-Chandragupta samjhauta: Kabul se Kandahar"),
    (7, None, "To Sikandar Bharat se waapas kyon muda?"),
    (8, None, "Jo jeeta wahi Sikandar: jeet ka doosra naam"),
    (9, None, "Teen sawaal"),
    (10, None, "Record Greek-Roman lekhakon ka; woh bhi Porus ki taareef karein"),
    (11, None, "Agli baar yaad rahega; har saal isa poorv"),
    (12, None, "Map dekhiye: Greece aur Macedonia"),
    (13, "अब इसके right", "Persian Empire: Egypt se Sindhu tak"),
    (14, None, "Shahenshah, Satrap aur 2,700 km ki Royal Road"),
    (15, None, "150 saal pehle Athens jala: badle ka bahana"),
    (16, None, "356 BC, Pella: Alexandros ka janm"),
    (17, None, "13 saal ke Sikandar ke guru Aristotle"),
    (18, None, "Bucephalus: 'Macedonia tere liye chhota hai'"),
    (19, None, "Yahi ghoda Jhelum tak pahunchega"),
    (20, None, "Philip ki sena: saal bhar taiyaar, machine jaisi"),
    (21, None, "Phalanx: 16 kataarein, 6 m ka Sarissa"),
    (22, None, "Nihaai aur hathoda: Phalanx + Companions"),
    (23, None, "Jeet ki pehli wajah; Bharat me kuch naya milega"),
    (24, None, "338 BC Chaeronea: 18 saal ka Sikandar"),
    (25, None, "336 BC: Philip ka qatl, 20 saal ka raja"),
    (26, None, "Thebes mitti me: 6,000 mare, 30,000 ghulaam"),
    (27, None, "334 BC Hellespont: Europe se Asia"),
    (28, None, "Granicus: Cleitus ne jaan bachaayi"),
    (29, None, "Jeet ki teesri wajah: qismat"),
    (30, None, "333 BC Issus: Darius rath mod kar bhaaga"),
    (31, None, "Doosri wajah: sena ek aadmi par tiki"),
    (32, None, "Darius ka parivaar, khat aur jawaab"),
    (33, None, "Tyre: samundar par sadak, aaj zameen se juda"),
    (34, None, "Egypt bina lade, Alexandria"),
    (35, None, "331 BC Gaugamela: senaon ki ginti"),
    (35, "Persians पहियों", "Hansiya rath, darar, Darius phir bhaaga"),
    (36, None, "Babylon, Susa: 50,000 Talent chaandi"),
    (36, "तीन सौ तीस", "Persepolis jala, Darius mara, sultanat khatam"),
    (37, None, "Aadha hisaab: teen wajahein; ab saamne Bharat"),
    (39, None, "Bactria-Sogdiana: teen saal ghaat ki ladaai"),
    (39, "और यहीं Samarkand", "Samarkand: Sikandar ne Cleitus ko maara"),
    (40, None, "327 BC Hindu Kush paar; Sindhu se India naam"),
    (41, None, "Massaga: takhne me teer, auratein aakhir tak ladin"),
    (42, None, "Taxila: Ambhi ne raasta diya"),
    (43, None, "Porus ka jawaab: apni sarhad par, apni sena ke saath"),
    (44, None, "326 BC Jhelum: ufaan par nadi, is taraf Sikandar, us taraf Porus"),
    (45, None, "Porus ki sena aur haathiyon ka plan"),
    (46, None, "Raat-raat bhar shor: Sikandar ki chaal"),
    (47, None, "Toofaani raat: 27 km upar nadi paar"),
    (48, None, "Ek aur dweep: chhaati tak paani"),
    (49, None, "Subah: Porus ka beta, keechad me dhanse rath"),
    (50, None, "Porus ka sabse mushkil faisla"),
    (50, "एक समतल", "Haathiyon ki deewar, burj jaisi"),
    (51, None, "Coenus ka gheraa, Phalanx haathiyon se bhidi"),
    (52, None, "Haathiyon ka kahar"),
    (53, None, "Arrian: Porus Darius ki tarah bhaaga nahi"),
    (54, None, "Ghayal Porus ne Ambhi par haathi moda"),
    (55, None, "'Jaisa ek raja doosre raja ke saath'"),
    (56, None, "Raaj waapas, aur bada karke"),
    (57, None, "Bucephalus ki maut, Bucephala shahar"),
    (58, None, "Plutarch: is ladaai ne hausla tod diya"),
    (59, None, "Ganga ke paar Nanda sena: 200 vs 6,000 haathi"),
    (61, None, "326 BC Beas: 70 din baarish, 8 saal ghar se door"),
    (62, None, "Coenus: 'har sainik ghar dekhna chahta hai'"),
    (63, None, "Teen din tambu, bure sanket: 'Waapas!'"),
    (65, None, "12 vediyaan aur daitya jaise hathiyaar"),
    (66, None, "Doosre sawaal ka jawaab"),
    (67, None, "Malli qila: teer pasliyon me"),
    (68, None, "Gedrosia registan: 60 din"),
    (69, None, "323 BC Babylon: bukhaar, sainik guzarte hain"),
    (70, None, "Sirf 32 saal me maut"),
    (71, None, "Pehle sawaal ka poora jawaab: chaar kaaran, 'sabse taaqatwar ko'"),
    (72, None, "Generalon ne sultanat baanti: Ptolemy, Seleucus"),
    (73, None, "Punjab me ek jawaan: Chandragupta Maurya"),
    (74, None, "Chanakya-Chandragupta ne Nanda khatam kiya"),
    (75, None, "305 BC: Seleucus ke saamne Chandragupta"),
    (75, "Strabo के", "Kabul, Kandahar, Baluchistan Maurya ko; badle me 500 haathi"),
    (76, None, "Hindu Kush ab Bharat ki seema; Megasthenes ka Pataliputra"),
    (77, None, "301 BC Ipsus: faisla Bharat ke haathiyon ne kiya"),
    (78, None, "Agli baar jab koi kahe, jo jeeta wahi Sikandar"),
    (79, None, "Sikandar ko kisne roka? Comment me likhiye"),
]

CHAP_NAME = {0: "Preview", 15: "Close"}


def norm(t: str) -> str:
    return re.sub(r"[।,.?!'\"’‘]", "", t)


def fmt(t: float) -> str:
    m, s = divmod(t, 60)
    return f"{int(m)}:{s:04.1f}"


def main() -> None:
    d = json.loads((ROOT / "words.json").read_text())
    words, paras, chaps = d["words"], d["paragraphs"], d["chapters"]
    pstart = {p["para"]: p["start"] for p in paras}
    pchap = {p["para"]: p["chap"] for p in paras}
    # start time and first word index of each scene
    starts = []
    for para, phrase, _ in SCENES:
        ws = [w for w in words if w["para"] == para]
        if phrase is None:
            starts.append((pstart[para], ws[0]["i"]))
            continue
        toks = phrase.split()
        for k in range(len(ws) - len(toks) + 1):
            if all(norm(ws[k + j]["w"]) == norm(toks[j]) for j in range(len(toks))):
                starts.append((ws[k]["start"], ws[k]["i"]))
                break
        else:
            raise SystemExit(f"split phrase not found: P{para} {phrase}")
    total = paras[-1]["end"]
    # paragraph that ends each scene: the one before the next scene's paragraph (or same if split)
    out, sw = [], {}
    for n, (para, phrase, title) in enumerate(SCENES):
        s, wi = starts[n]
        e, wj = (starts[n + 1] if n + 1 < len(SCENES) else (total, len(words)))
        last_para = words[wj - 1]["para"]
        c = pchap[para]
        chap = CHAP_NAME.get(c, chaps[c]["title"])
        out.append({"scene": n + 1, "chapter": chap, "paras": [para + 1, last_para + 1],
                    "start": round(s, 2), "end": round(e, 2), "title": title})
        sw[str(n + 1)] = {"start": round(s, 2), "end": round(e, 2), "title": title, "chapter": chap,
                          "words": [[w["start"], w["end"], w["w"]] for w in words[wi:wj]]}
    (ROOT / "scenes.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    (ROOT / "scene_words.json").write_text(json.dumps(sw, ensure_ascii=False) + "\n")

    md = ["# Alexander: scene breakdown (VO at 1.10×, 21:16)", "",
          "Scene times come from the word-timed transcript of the VO (1.10× timeline). Paragraph numbers refer to",
          "`elevenlabs_script_v2.txt`. Data for the edit: `scenes.json`, words per scene: `scene_words.json`.",
          "Built by `tools/alexander/scenes.py`.", ""]
    cur = None
    for sc in out:
        if sc["chapter"] != cur:
            cur = sc["chapter"]
            group = [x for x in out if x["chapter"] == cur]
            a, b = group[0]["start"], group[-1]["end"]
            md += ["", f"## {cur}  ({fmt(a)}–{fmt(b)}, {round(b - a)} s)", "",
                   "| # | In | Out | Dur | Paras | Scene |", "|---|---|---|---|---|---|"]
        p = sc["paras"]
        ps = f"{p[0]}" if p[0] == p[1] else f"{p[0]}–{p[1]}"
        md.append(f"| {sc['scene']} | {fmt(sc['start'])} | {fmt(sc['end'])} | "
                  f"{sc['end'] - sc['start']:.1f}s | {ps} | {sc['title']} |")
    (ROOT / "scenes.md").write_text("\n".join(md) + "\n")
    durs = [x["end"] - x["start"] for x in out]
    print(len(out), "scenes; avg", round(sum(durs) / len(durs), 1), "s; min", round(min(durs), 1),
          "max", round(max(durs), 1), "; end", total)


if __name__ == "__main__":
    main()
