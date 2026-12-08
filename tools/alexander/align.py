"""Put the Alexander VO's word times onto the script's own words.

    python3 -I tools/alexander/align.py

In:  public/alexander/whisper_words.json (tools/alexander/vo_words.py, faster-whisper medium on the 1.10x VO)
     public/alexander/elevenlabs_script_v2.txt (the text the VO was read from: numbers spelled out)
     public/alexander/narration_v2.txt (the same text with chapter headings and digits)
Out: public/alexander/words.json:
       words:      [{i, w (as spoken), start, end, para, chap, sim}]  sim = how well Whisper's word matched (0..1),
                   null start/end never happens: unmatched words are interpolated and get sim 0
       paragraphs: [{para, chap, start, end, text}]
       chapters:   [{chap, title, start, end}]
     and prints the paragraphs where the VO and the script disagree most (a changed line, a retake, a skip).

Matching: both sides are romanised (Devanagari -> rough Latin, English words stay Latin; Whisper's digits are spelled
out in Hindi first) and aligned with dynamic programming on string similarity, as in tools/junagadh_timing.py.
"""
import difflib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
A = ROOT / "public/alexander"

H = ("शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस "
     "इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकत्तीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस "
     "सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास "
     "इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ "
     "अड़सठ उनहत्तर सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी अस्सी इक्यासी बयासी "
     "तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे "
     "अट्ठानवे निन्यानवे").split()


def hw(n: int) -> str:
    if n < 100:
        return H[n]
    if n < 1000:
        h, r = divmod(n, 100)
        return H[h] + " सौ" + ("" if r == 0 else " " + H[r])
    if n < 100000:
        t, r = divmod(n, 1000)
        return H[t] + " हज़ार" + ("" if r == 0 else " " + hw(r))
    lk, r = divmod(n, 100000)
    return H[lk] + " लाख" + ("" if r == 0 else " " + hw(r))


# Devanagari -> rough Latin, enough to compare "पोरस" with "Porus"
CONS = dict(zip("कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहक़ख़ग़ज़ड़ढ़फ़",
                ["k", "kh", "g", "gh", "n", "ch", "chh", "j", "jh", "n", "t", "th", "d", "dh", "n", "t", "th", "d", "dh",
                 "n", "p", "ph", "b", "bh", "m", "y", "r", "l", "v", "sh", "sh", "s", "h"]))
CONS.update({"क़": "q", "ख़": "kh", "ग़": "g", "ज़": "z", "ड़": "r", "ढ़": "rh", "फ़": "f"})
VOW = {"अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo", "ऋ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au",
       "ऑ": "o"}
MAT = {"ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o"}


def roman(word: str) -> str:
    w = re.sub(r"[^\wऀ-ॿ]", "", word.lower())
    w = w.replace("़", "")  # nukta: compare ज़ with ज
    out, i = [], 0
    while i < len(w):
        c = w[i]
        if c in CONS:
            out.append(CONS[c])
            nxt = w[i + 1] if i + 1 < len(w) else ""
            if nxt in MAT:
                out.append(MAT[nxt]); i += 1
            elif nxt == "्":
                i += 1
            elif nxt and (nxt in CONS or nxt in VOW or nxt in "ंँ"):
                out.append("a")
        elif c in VOW:
            out.append(VOW[c])
        elif c in "ंँ":
            out.append("n")
        elif c in "ः्":
            pass
        elif c.isascii():
            out.append(c)
        i += 1
    s = re.sub(r"c(?!h)", "k", "".join(out))
    # fold spellings that sound alike
    for a, b in (("aa", "a"), ("ee", "i"), ("oo", "u"), ("ph", "f"), ("w", "v"), ("q", "k"), ("x", "ks"),
                 ("kk", "k"), ("ll", "l"), ("ss", "s"), ("tt", "t"), ("y", "i")):
        s = s.replace(a, b)
    return s


def whisper_tokens(words: list) -> list:
    """Spell Whisper's digits out the way the script does, keeping each token's time."""
    out = []
    for st, en, w in words:
        d = re.sub(r"[,.]", "", w)
        if re.fullmatch(r"\d+", d):
            parts = hw(int(d)).split()
            step = (en - st) / len(parts)
            out += [[st + k * step, st + (k + 1) * step, p] for k, p in enumerate(parts)]
        else:
            out.append([st, en, w])
    return out


def main() -> None:
    ww = json.loads((A / "whisper_words.json").read_text())
    wt = whisper_tokens(ww["words"])
    paras = [p for p in (A / "elevenlabs_script_v2.txt").read_text().strip().split("\n\n")]
    titles = [h[2:].strip() for h in (A / "narration_v2.txt").read_text().split("\n") if h.startswith("# ")]
    # chapter of each paragraph: narration_v2.txt has the same paragraphs under its headings
    chap_of, c = [], -1
    for block in (A / "narration_v2.txt").read_text().strip().split("\n\n"):
        if block.startswith("# "):
            c += 1
        else:
            chap_of.append(c)
    assert len(chap_of) == len(paras), (len(chap_of), len(paras))

    sw = []  # script words
    for pi, p in enumerate(paras):
        for w in p.split():
            sw.append({"w": w, "para": pi, "chap": chap_of[pi]})
    a = [roman(x["w"]) for x in sw]
    b = [roman(x[2]) for x in wt]
    n, m = len(a), len(b)

    def sim(i: int, j: int) -> float:
        if not a[i] or not b[j]:
            return 0.0
        return difflib.SequenceMatcher(None, a[i], b[j]).ratio()

    # banded DP: the two sides run at the same pace, so only look near the diagonal
    band = 400
    INF = float("inf")
    D = [dict() for _ in range(n + 1)]
    D[0] = {j: float(j) for j in range(0, min(m, band) + 1)}
    for i in range(1, n + 1):
        centre = int(i * m / n)
        row = {}
        for j in range(max(0, centre - band), min(m, centre + band) + 1):
            best = D[i - 1].get(j, INF) + 1  # script word with no Whisper word
            if j > 0:
                best = min(best, row.get(j - 1, INF) + 1)  # extra Whisper word
                best = min(best, D[i - 1].get(j - 1, INF) + (1 - sim(i - 1, j - 1)) * 2)
            row[j] = best
        D[i] = row
    i, j, match = n, m, {}
    while i > 0 and j > 0:
        cur = D[i].get(j, INF)
        diag = D[i - 1].get(j - 1, INF) + (1 - sim(i - 1, j - 1)) * 2
        if abs(cur - diag) < 1e-9:
            match[i - 1] = j - 1; i -= 1; j -= 1
        elif abs(cur - (D[i - 1].get(j, INF) + 1)) < 1e-9:
            i -= 1
        else:
            j -= 1

    for k, x in enumerate(sw):
        jj = match.get(k)
        s = sim(k, jj) if jj is not None else 0.0
        if jj is not None and s >= 0.34:
            x["start"], x["end"], x["sim"] = round(wt[jj][0], 3), round(wt[jj][1], 3), round(s, 2)
        else:
            x["start"] = x["end"] = None
            x["sim"] = 0.0
    # interpolate the unmatched ones between their matched neighbours
    known = [k for k, x in enumerate(sw) if x["start"] is not None]
    for k, x in enumerate(sw):
        if x["start"] is None:
            prev = max((q for q in known if q < k), default=None)
            nxt = min((q for q in known if q > k), default=None)
            t0 = sw[prev]["end"] if prev is not None else 0.0
            t1 = sw[nxt]["start"] if nxt is not None else ww["duration"]
            lo, hi = (prev if prev is not None else -1), (nxt if nxt is not None else n)
            f0, f1 = (k - lo) / (hi - lo), (k - lo + 1) / (hi - lo)
            x["start"], x["end"] = round(t0 + (t1 - t0) * f0, 3), round(t0 + (t1 - t0) * f1, 3)
    for k, x in enumerate(sw):
        x["i"] = k

    P = []
    for pi, p in enumerate(paras):
        ws = [x for x in sw if x["para"] == pi]
        P.append({"para": pi, "chap": chap_of[pi], "start": ws[0]["start"], "end": ws[-1]["end"],
                  "match": round(sum(1 for x in ws if x["sim"] > 0) / len(ws), 2), "text": p})
    C = []
    for ci, t in enumerate(titles):
        ps = [p for p in P if p["chap"] == ci]
        C.append({"chap": ci, "title": re.sub(r"\s*\(\d+:\d\d–\d+:\d\d\)$", "", t), "start": ps[0]["start"],
                  "end": ps[-1]["end"]})
    out = {"vo": "public/alexander/audio/alexander_vo_x110.wav", "duration": ww["duration"],
           "words": [{k: x[k] for k in ("i", "w", "start", "end", "para", "chap", "sim")} for x in sw],
           "paragraphs": P, "chapters": C}
    (A / "words.json").write_text(json.dumps(out, ensure_ascii=False, indent=0))

    matched = sum(1 for x in sw if x["sim"] > 0)
    print(f"script words {n}, whisper tokens {m}, matched {matched} ({matched / n:.1%})")
    print(f"VO {ww['duration']:.1f} s; first word {sw[0]['start']:.2f} s, last word ends {sw[-1]['end']:.2f} s")

    def mmss(t: float) -> str:
        return f"{int(t // 60)}:{t % 60:05.2f}"
    for c in C:
        print(f"  {mmss(c['start']):>9} – {mmss(c['end']):>9}  {c['title']}")
    worst = sorted(P, key=lambda p: p["match"])[:8]
    print("paragraphs with the weakest match (check these by ear):")
    for p in worst:
        print(f"  {p['match']:.2f}  {mmss(p['start'])}  {p['text'][:70]}")


if __name__ == "__main__":
    main()
