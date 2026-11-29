"""Word timing for the Thames Short: faster-whisper words on vo_115.wav, spellings corrected to the script.

    python3 -I tools/thames/timing.py <words.json>   # -> src/thames/timing.json
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FIX = {0: "तुम", 1: "यमुना", 10: "London", 12: "Thames", 14: "मर चुकी", 15: "थी", 16: "पर", 18: "उसमें", 22: "तरह", 24: "मछलियाँ",
       25: "हैं", 26: "London", 28: "सारी", 29: "गंदगी", 30: "सीधे", 31: "Thames", 34: "थी", 35: "1858 की गर्मी में", 36: "बदबू",
       37: "इतनी", 38: "बढ़ी", 43: "Parliament", 45: "बैठना", 46: "मुश्किल", 47: "हो गया", 51: "The Great", 52: "Stink",
       54: "engineer", 55: "Joseph", 56: "Bazalgette", 60: "दोनों", 63: "बड़े", 64: "sewer", 72: "ले गए", 74: "cholera",
       75: "लगभग", 76: "ख़त्म", 77: "हो गया", 80: "बढ़ता", 87: "London", 90: "69", 97: "मछली", 101: "biologically", 102: "dead",
       103: "घोषित", 109: "London", 112: "हटाई", 113: "नहीं", 114: "साफ़", 116: "बड़े", 117: "sewage", 118: "treatment",
       119: "plant", 120: "बने", 121: "ऑक्सीजन", 122: "वाली", 123: "boats", 124: "उतारी", 125: "गईं", 127: "रोज़", 128: "30",
       129: "टन", 131: "ऑक्सीजन", 134: "घोल", 136: "हैं", 139: "25", 142: "लंबी", 144: "super", 145: "sewer", 146: "क़रीब",
       149: "करोड़", 150: "रुपये", 151: "की", 153: "Thames", 155: "seals", 159: "sharks", 161: "लौट आए", 165: "यमुना",
       168: "Yamunotri", 172: "मथुरा", 173: "आगरा", 183: "1376", 184: "किलोमीटर", 189: "माँ", 194: "छठ", 197: "खड़े",
       204: "सिर्फ़", 205: "22", 209: "हिस्सा", 214: "2", 215: "प्रतिशत", 217: "क़रीब", 218: "80", 219: "प्रतिशत", 220: "प्रदूषण",
       226: "भी", 229: "हिस्सा", 230: "सिर्फ़", 235: "नजफ़गढ़", 238: "मतलब", 241: "जगह", 247: "जगह", 249: "₹6800",
       250: "करोड़", 251: "रुपये", 252: "ख़र्च", 256: "भी", 257: "यमुना", 258: "साफ़", 261: "क्योंकि", 266: "गंदा",
       267: "पानी", 270: "साफ़", 272: "यमुना", 274: "पहुँचता", 276: "London", 278: "अपनी", 280: "दो बार", 281: "ज़िंदा",
       283: "यमुना", 285: "धड़कन", 287: "लौट", 294: "कि"}
MERGE = {(7, 8): "1957", (19, 21): "115", (140, 141): "किलोमीटर", (147, 148): "55 हज़ार", (156, 157): "seahorses",
         (170, 171): "निकलकर", (176, 177): "प्रयागराज", (192, 193): "जिसमें", (206, 207): "किलोमीटर", (224, 225): "उसमें"}
END = {6, 15, 25, 34, 47, 52, 72, 77, 84, 99, 106, 115, 120, 136, 151, 162, 167, 182, 191, 199, 222, 237, 248, 260, 275, 282, 289, 298}  # sentence ends


def main() -> None:
    W = json.loads(Path(sys.argv[1]).read_text())
    skip, words = set(), []
    for i, (s, e, w) in enumerate(W):
        if i in skip:
            continue
        m = next(((a, b) for (a, b) in MERGE if a == i), None)
        if m:
            words.append([s, W[m[1]][1], MERGE[m], m[1] in END or i in END])
            skip.update(range(m[0] + 1, m[1] + 1))
            continue
        words.append([s, e, FIX.get(i, w), i in END])
    caps, cur = [], []
    for k, w in enumerate(words):
        cur.append(k)
        nxt = words[k + 1] if k + 1 < len(words) else None
        if (len(cur) >= 3 and not (nxt is not None and nxt[3])) or len(cur) == 4 or w[3] or nxt is None or nxt[0] - w[1] > 0.3:
            caps.append(cur)
            cur = []
    out = {"words": [[round(s, 2), round(e, 2), w] for s, e, w, _ in words], "caps": caps}
    (ROOT / "src" / "thames" / "timing.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    print(len(words), "words,", len(caps), "caption chunks")
    print(" | ".join(" ".join(words[k][2] for k in c) for c in caps))


if __name__ == "__main__":
    main()
