#!/bin/bash
# Render "The Man Who Sold the Shovels" in 4K at 24 fps in chunks (so frames can be checked while it runs), then join + mux audio.
cd "$(dirname "$0")/.."
mkdir -p out/sam_ep/chunks
N=2446; STEP=400
for ((a=${FROM:-0}; a<${UNTIL:-N}; a+=STEP)); do
  b=$((a+STEP-1)); [ $b -ge $N ] && b=$((N-1))
  f=out/sam_ep/chunks/c_$(printf %04d $a).mp4
  [ -f "$f" ] && continue
  npx remotion render src/index.ts SamShort "$f.tmp.mp4" --frames=$a-$b --scale=2 --concurrency=4 --codec=h264 --crf=16 --muted --log=error && mv "$f.tmp.mp4" "$f"; rm -rf /tmp/remotion-webpack-bundle-*
  echo "CHUNK $a-$b DONE $(TZ=Asia/Kolkata date +%H:%M)"
done
[ -n "$UNTIL" ] && [ "$UNTIL" -lt "$N" ] && exit 0
ls out/sam_ep/chunks/c_*.mp4 | sed 's/^/file /;s#file out/sam_ep/chunks/#file #' > out/sam_ep/chunks/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/sam_ep/chunks/list.txt -c copy out/sam_ep/sam_4k_noaudio.mp4
ffmpeg -v error -y -i out/sam_ep/sam_4k_noaudio.mp4 -i public/sam/mix.wav -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-14:TP=-1:LRA=7" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart out/sam_ep/sam_4k.mp4
ffmpeg -v error -y -i out/sam_ep/sam_4k.mp4 -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 18 -preset medium -c:a copy -movflags +faststart out/sam_ep/sam_1080p.mp4
echo ALLDONE
