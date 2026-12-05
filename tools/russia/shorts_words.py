"""Word timings for the Russia Shorts VOs (faster-whisper small, Hindi; the 1.10x VO). Writes public/russia/shorts/words_N.json."""
import json, subprocess, sys
import numpy as np
from pathlib import Path
from faster_whisper import WhisperModel

root = Path(__file__).resolve().parents[2] / 'public/russia/shorts'
m = WhisperModel('small', device='cpu', compute_type='int8')
for n in sys.argv[1:] or ['1', '2', '3', '4', '5']:
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(root / f'vo/vo{n}_110.wav'), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    segs, info = m.transcribe(audio, language='hi', word_timestamps=True, vad_filter=False, beam_size=5)
    words = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
    (root / f'words_{n}.json').write_text(json.dumps({'duration': info.duration, 'words': words}, ensure_ascii=False))
    print(n, round(info.duration, 1), len(words))
