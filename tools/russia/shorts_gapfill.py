"""Fill holes in the Shorts word timings: wherever Whisper left more than 1.4 s without words but the VO is not silent,
re-transcribe just that stretch and merge the words in. Safe to run again (words are de-duplicated)."""
import json, subprocess, sys
import numpy as np
from pathlib import Path
from faster_whisper import WhisperModel

root = Path(__file__).resolve().parents[2] / 'public/russia/shorts'
m = WhisperModel('small', device='cpu', compute_type='int8')


def dedupe(w):
    w = sorted(w, key=lambda x: x[0])
    out = []
    for x in w:
        if out and abs(out[-1][0] - x[0]) < 0.08 and out[-1][2] == x[2]:
            continue
        out.append(x)
    return out


for n in sys.argv[1:] or ['1', '2', '3', '4', '5']:
    f = root / f'words_{n}.json'
    d = json.loads(f.read_text())
    w = dedupe(d['words'])
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(root / f'vo/vo{n}_110.wav'), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    dur = d['duration']
    bounds = [(0.0, w[0][0])] + [(w[i][1], w[i + 1][0]) for i in range(len(w) - 1)] + [(w[-1][1], dur)]
    for a, b in bounds:
        if b - a <= 1.4:
            continue
        seg = audio[int(a * 16000):int(b * 16000)]
        if seg.size == 0 or np.sqrt(np.mean(seg ** 2)) < 0.01:
            continue                                   # a real pause
        lo = max(0.0, a - 0.25)
        clip = audio[int(lo * 16000):int(min(dur, b + 0.25) * 16000)]
        segs, _ = m.transcribe(clip, language='hi', word_timestamps=True, vad_filter=False, beam_size=5,
                               condition_on_previous_text=False)
        new = [[round(x.start + lo, 2), round(x.end + lo, 2), x.word.strip()] for s in segs for x in s.words]
        new = [x for x in new if a - 0.1 <= x[0] < b]
        w += new
        print(n, f'{a:.1f}-{b:.1f}', len(new))
    d['words'] = dedupe(w)
    f.write_text(json.dumps(d, ensure_ascii=False))
