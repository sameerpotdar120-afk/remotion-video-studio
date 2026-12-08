"""Re-time stretches of the Alexander VO that the full Whisper pass skipped, and splice them into whisper_words.json.

    python3 -I tools/alexander/vo_patch.py 443.5:456.1 960.9:970.7

Each window is transcribed alone (faster-whisper medium, Hindi), its words shifted to VO time, and every old word whose
start falls inside the window is replaced.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parents[2]
WAV = ROOT / "public/alexander/audio/alexander_vo_x110.wav"
JS = ROOT / "public/alexander/whisper_words.json"


def main() -> None:
    data = json.loads(JS.read_text())
    model = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=4)
    for win in sys.argv[1:]:
        a, b = (float(x) for x in win.split(":"))
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(b - a), "-i", str(WAV), "-f", "s16le",
                              "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
        audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
        segs, _ = model.transcribe(audio, language="hi", word_timestamps=True, vad_filter=False, beam_size=5,
                                   condition_on_previous_text=False)
        new = [[round(a + w.start, 3), round(a + w.end, 3), w.word.strip()] for s in segs for w in s.words]
        old = data["words"]
        data["words"] = sorted([w for w in old if not a <= w[0] < b] + new, key=lambda w: w[0])
        print(f"{a}-{b}: {len(new)} words:", " ".join(w[2] for w in new))
    JS.write_text(json.dumps(data, ensure_ascii=False))


if __name__ == "__main__":
    main()
