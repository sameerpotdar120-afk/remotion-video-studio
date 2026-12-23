#!/bin/bash
# Render "Your Second Heart" in chunks (frames can be checked while it runs), then join + mux VO and SFX.
# SCALE=1 -> 1080p trial, SCALE=2 -> 4K final.  Usage: SCALE=1 bash scripts/calf_render.sh
cd "$(dirname "$0")/.."
S=${SCALE:-1}; D=out/calf/r$S; mkdir -p $D/chunks
N=2886; STEP=${STEP:-400}
for ((a=${FROM:-0}; a<${UNTIL:-N}; a+=STEP)); do
  b=$((a+STEP-1)); [ $b -ge $N ] && b=$((N-1))
  f=$D/chunks/c_$(printf %04d $a).mp4
  [ -f "$f" ] && continue
  npx remotion render src/index.ts CalfShort "$f.tmp.mp4" --frames=$a-$b --scale=$S --concurrency=4 --codec=h264 --crf=16 --muted --log=error && mv "$f.tmp.mp4" "$f"
  echo "CHUNK $a-$b DONE $(TZ=Asia/Kolkata date +%H:%M)"
done
[ -n "$UNTIL" ] && [ "$UNTIL" -lt "$N" ] && exit 0
ls $D/chunks/c_*.mp4 | sed "s#^$D/chunks/#file #" > $D/chunks/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $D/chunks/list.txt -c copy $D/noaudio.mp4
ffmpeg -v error -y -i public/calf/voice.wav -i public/calf/sfx.wav -filter_complex "[1]volume=0.55[s];[0][s]amix=inputs=2:normalize=0:duration=first" -ar 48000 public/calf/mix.wav
ffmpeg -v error -y -i $D/noaudio.mp4 -i public/calf/mix.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1:LRA=7" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart $D/second_heart.mp4
echo ALLDONE
