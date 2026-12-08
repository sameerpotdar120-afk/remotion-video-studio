"""Word times for the Alexander VO (the 1.10x WAV): faster-whisper medium, Hindi, int8 on CPU.

    python3 -I tools/alexander/vo_words.py

Writes public/alexander/whisper_words.json: {"duration": s, "words": [[start, end, word], ...]}.
"""
import json
import subprocess
import time
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parents[2]
WAV = ROOT / "public/alexander/audio/alexander_vo_x110.wav"
OUT = ROOT / "public/alexander/whisper_words.json"


def main() -> None:
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(WAV), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    model = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=4)
    t0 = time.time()
    segs, info = model.transcribe(audio, language="hi", word_timestamps=True, vad_filter=False, beam_size=5,
                                  condition_on_previous_text=False)
    words = []
    for s in segs:
        words += [[round(w.start, 3), round(w.end, 3), w.word.strip()] for w in s.words]
        print(f"{s.end:8.1f} / {info.duration:.1f}  ({time.time() - t0:.0f} s)", flush=True)
    OUT.write_text(json.dumps({"duration": info.duration, "words": words}, ensure_ascii=False))
    print("done", len(words), "words", f"{time.time() - t0:.0f} s")


if __name__ == "__main__":
    main()
