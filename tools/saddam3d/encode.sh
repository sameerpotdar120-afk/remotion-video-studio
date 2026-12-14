#!/usr/bin/env bash
# Encode the speech clip's RGBA PNG frames (from anim_speech.py) into:
#   <name>.mp4      h264 on the drawing's background colour (162,142,130), for review and direct use
#   <name>_alpha.mov ProRes 4444 with alpha, to drop the character over a map or any plate in the edit
# usage: tools/saddam3d/encode.sh <frames_dir> <out_basename>
set -euo pipefail
DIR=$1
OUT=$2
SIZE=$(python3 -c "from PIL import Image; im=Image.open('$DIR/f_0001.png'); print('%dx%d' % im.size)")
ffmpeg -y -loglevel error -f lavfi -i "color=c=0xA28E82:s=${SIZE}:r=30" -framerate 30 -i "$DIR/f_%04d.png" \
  -filter_complex "[0][1]overlay=shortest=1,format=yuv420p" -c:v libx264 -crf 14 -preset slow \
  -movflags +faststart "$OUT.mp4"
ffmpeg -y -loglevel error -framerate 30 -i "$DIR/f_%04d.png" -c:v prores_ks -profile:v 4444 \
  -pix_fmt yuva444p10le -alpha_bits 16 "${OUT}_alpha.mov"
ls -la "$OUT.mp4" "${OUT}_alpha.mov"
