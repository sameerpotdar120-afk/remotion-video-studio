#!/usr/bin/env bash
# Render one Russia scene in 4K and add its mix:  tools/russia/render_scene.sh <NN> <mix.wav> <out_dir>
#   -> <out_dir>/sceneNN_4k.mp4, and public/russia/fx/sNN_end.jpg (its last frame, for the next scene's join)
set -euo pipefail
n=$1; mix=$2; out=$3
silent="$out/s${n}_4k_silent.mp4"
npx remotion render src/russia/render.tsx "RU$n" "$silent" --scale=2 --crf=17 --concurrency=3 --timeout=180000 --muted --log=error
ffmpeg -v error -y -i "$silent" -i "$mix" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest "$out/scene${n}_4k.mp4"
ffmpeg -v error -y -sseof -0.04 -i "$out/scene${n}_4k.mp4" -frames:v 1 -vf scale=1920:1080:flags=lanczos -q:v 2 "public/russia/fx/s${n}_end.jpg"
rm -f "$silent"
ls -la "$out/scene${n}_4k.mp4"
