"""Russia Shorts: put the SCRIPT's words (correct spelling) on the Whisper word timings, then cut them into caption
chunks with numbers shown as digits (voice profile: captions use digits).

    python3 -I tools/russia/shorts_align.py [1 2 3 4 5]

Reads the VO blocks in exports/russia_shorts_scripts.md and public/russia/shorts/words_N.json; writes
public/russia/shorts/align_N.json (every script token with its time) and caps_N.json (caption chunks).
Alignment: a monotonic best-match path (Needleman-Wunsch, no gap cost) on a loose Devanagari spelling; tokens with no
match (English names, numbers) get times interpolated between their matched neighbours, by length."""
import json
import re
import sys
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SHORTS = ROOT / 'public/russia/shorts'

# number phrases as the VO says them -> as the captions show them
DISPLAY = [
    ('बाईस हज़ार', '22,000'), ('तीन सौ साल', '300 साल'), ('साढ़े चार लाख', '4.5 लाख'), ('दो लाख', '2 लाख'),
    ('दसियों हज़ार', 'दसियों हज़ार'), ('करीब सौ साल', 'करीब 100 साल'), ('सौ साल', '100 साल'), ('सौ मनकों', '100 मनकों'),
    ('eighteen oh one', '1801'), ('eighteen twelve', '1812'), ('nineteen oh four', '1904'), ('nineteen oh five', '1905'),
    ('nineteen seventeen', '1917'), ('sixteen thirteen', '1613'), ('eighteen eighty-five', '1885'),
    ('eighteen ninety-five', '1895'), ('nineteen forty-seven', '1947'),
    ('तेईस मार्च', '23 मार्च'), ('चौदह सितंबर', '14 सितंबर'), ('आठ मार्च', '8 मार्च'), ('बारह मार्च', '12 मार्च'),
    ('पंद्रह मार्च', '15 मार्च'), ('पंद्रह साल', '15 साल'), ('बारह साल', '12 साल'), ('सात महीने', '7 महीने'),
    ('पंद्रह किलोमीटर', '15 किलोमीटर'), ('आठ दिन', '8 दिन'), ('दो दिन', '2 दिन'), ('दो साल', '2 साल'),
    ('अड़तीस', '38'), ('तीन छोटी', '3 छोटी'), ('सिर्फ़ तीन', 'सिर्फ़ 3'), ('पहुँचे सिर्फ़ तीन', 'पहुँचे सिर्फ़ 3'),
    ('दिन एक', 'दिन 1'), ('दिन दो', 'दिन 2'), ('दिन तीन', 'दिन 3'), ('दिन चार', 'दिन 4'), ('दिन पाँच', 'दिन 5'),
    ('दिन छह और सात', 'दिन 6 और 7'), ('दिन आठ', 'दिन 8'),
]


def vo_blocks():
    s = (ROOT / 'exports/russia_shorts_scripts.md').read_text()
    return re.findall(r'\*\*VO\*\*\n```\n(.*?)```', s, re.S)


def norm(w):
    w = re.sub(r'[^\w]', '', w.lower())
    for a, b in (('़', ''), ('ँ', 'ं'), ('ि', 'ी'), ('ु', 'ू'), ('्', ''), ('ॉ', 'ा'), ('ऑ', 'आ'), ('ज़', 'ज'), ('फ़', 'फ'),
                 ('ख़', 'ख'), ('ग़', 'ग'), ('ड़', 'ड'), ('ढ़', 'ढ'), ('क़', 'क'), ('ण', 'न'), ('ऋ', 'र')):
        w = w.replace(a, b)
    return w


DEV = {'क': 'k', 'ख': 'k', 'ग': 'g', 'घ': 'g', 'च': 'c', 'छ': 'c', 'ज': 'j', 'झ': 'j', 'ट': 't', 'ठ': 't', 'ड': 'd',
       'ढ': 'd', 'ण': 'n', 'त': 't', 'थ': 't', 'द': 'd', 'ध': 'd', 'न': 'n', 'प': 'p', 'फ': 'f', 'ब': 'b', 'भ': 'b',
       'म': 'm', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 's', 'ष': 's', 'स': 's', 'ं': 'n'}


def skel_dev(w):
    """a Devanagari word as its consonant skeleton (Whisper writes English names this way: कोसाएक्स -> ksks)"""
    out = ''.join(DEV.get(ch, '') for ch in w)
    return re.sub(r'(.)\1+', r'\1', out)


def skel_en(w):
    w = re.sub(r'[^a-z]', '', w.lower())
    for a, b in (('ph', 'f'), ('th', 't'), ('sh', 's'), ('ch', 'c'), ('ck', 'k'), ('x', 'ks'), ('q', 'k'), ('w', 'v'), ('z', 'j')):
        w = w.replace(a, b)
    w = re.sub(r'c(?=[eiy])', 's', w).replace('c', 'k')
    w = re.sub(r'[aeiouyh]', '', w)
    return re.sub(r'(.)\1+', r'\1', w)


NUMKEY = {a.replace(' ', '¦'): re.sub(r'\D', '', b) for a, b in DISPLAY if re.search(r'\d', b)}


def sim(a, b, raw_a='', raw_b=''):
    if not a or not b:
        return 0.0
    da = NUMKEY.get(re.sub(r'[।,.:!?]+$', '', raw_a))
    if da or re.search(r'\d', raw_b):          # numbers: Whisper writes digits
        db = re.sub(r'\D', '', raw_b)
        return 1.0 if da and db and (da == db or (len(db) >= 2 and db in da)) else 0.0
    if re.search('[a-z]', a):          # an English word in the script: Whisper writes it in Devanagari
        sa, sb = skel_en(raw_a or a), skel_dev(raw_b)
        if len(sa) < 2 or len(sb) < 2:
            return 0.0
        r = SequenceMatcher(None, sa, sb).ratio()
        return r if r >= 0.67 else 0.0
    return SequenceMatcher(None, a, b).ratio()


def align(tokens, words):
    A = [norm(t) for t in tokens]
    Bw = [norm(w[2]) for w in words]
    n, m = len(A), len(Bw)
    S = [[0.0] * (m + 1) for _ in range(n + 1)]
    P = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            s = sim(A[i - 1], Bw[j - 1], tokens[i - 1], words[j - 1][2])
            best, p = S[i - 1][j], 1
            if S[i][j - 1] > best:
                best, p = S[i][j - 1], 2
            if s >= 0.5 and S[i - 1][j - 1] + s > best:
                best, p = S[i - 1][j - 1] + s, 3
            S[i][j], P[i][j] = best, p
    match = {}
    i, j = n, m
    while i and j:
        p = P[i][j]
        if p == 3:
            match[i - 1] = j - 1; i -= 1; j -= 1
        elif p == 1:
            i -= 1
        else:
            j -= 1
    times = [None] * n
    for i, j in match.items():
        times[i] = [words[j][0], words[j][1]]
    # interpolate the rest between anchors, by character length
    anchors = [(-1, words[0][0], words[0][0])] + [(i, *times[i]) for i in sorted(match)] + [(n, words[-1][1], words[-1][1])]
    for (i0, _, e0), (i1, s1, _) in zip(anchors, anchors[1:]):
        gap = list(range(i0 + 1, i1))
        if not gap:
            continue
        L = [max(1, len(tokens[k])) for k in gap]
        tot = sum(L); t = e0; span = max(0.05, s1 - e0)
        for k, l in zip(gap, L):
            d = span * l / tot
            times[k] = [round(t, 2), round(t + d, 2)]; t += d
    return times, len(match)


def chunks(tokens, times, maxw=3, maxc=20):
    """caption chunks: at most 3 words / ~20 characters, never across a sentence or comma break; numbers as digits"""
    out, cur = [], []

    def flush():
        if cur:
            text = ' '.join(tokens[k] for k in cur)
            out.append([times[cur[0]][0], times[cur[-1]][1], text])
            cur.clear()

    for k, tok in enumerate(tokens):
        cur.append(k)
        txt = ' '.join(tokens[x] for x in cur)
        if len(cur) >= maxw or len(txt) >= maxc or re.search(r'[।?.,:!]$', tok):
            flush()
    flush()
    # digits, punctuation trimmed (the caption shows words, not sentence marks)
    for c in out:
        t = re.sub(r'[।,.:]+(?=\s|$)', '', c[2]).strip()
        for a, b in DISPLAY:
            t = re.sub(r'(?<!\S)' + re.escape(a) + r'(?!\S)', b, t)
        c[2] = t
    # each chunk holds until the next one starts (no flicker in short pauses), but never more than 0.6 s past its end
    for a, b in zip(out, out[1:]):
        a[1] = round(min(b[0], a[1] + 0.6), 2)
    return [[round(a, 2), round(b, 2), t] for a, b, t in out if t]


def main():
    blocks = vo_blocks()
    for n in sys.argv[1:] or ['1', '2', '3', '4', '5']:
        text = blocks[int(n) - 1]
        # number phrases are kept whole so they never split across two captions
        for a, _ in DISPLAY:
            if ' ' in a:
                text = text.replace(a, a.replace(' ', '¦'))
        tokens = text.split()
        words = json.loads((SHORTS / f'words_{n}.json').read_text())['words']
        times, k = align(tokens, words)
        tokens = [t.replace('¦', ' ') for t in tokens]
        (SHORTS / f'align_{n}.json').write_text(json.dumps([[*times[i], tokens[i]] for i in range(len(tokens))], ensure_ascii=False))
        caps = chunks(tokens, times)
        (SHORTS / f'caps_{n}.json').write_text(json.dumps(caps, ensure_ascii=False))
        print(n, f'{k}/{len(tokens)} tokens matched, {len(caps)} captions, last ends {caps[-1][1]}')


if __name__ == '__main__':
    main()
