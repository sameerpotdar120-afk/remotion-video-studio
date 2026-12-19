#!/bin/bash
# round.sh <ref.png> <prev_render_name> <src_cache> <new_cache> <new_render_name> ENV...   tone round (coarse+fine) then full render + score
cd "$(dirname "$0")/../../.."; V=${V:-out/frames}
ref=$1; prev=$2; src=$3; dst=$4; name=$5; shift 5
cp -r out/$src out/$dst
for f in "" 1; do env "$@" SKIN_MAPS=out/$dst TONE_FINE=$f python3 tools/3d/fit_skin_tone.py $ref $V/$prev.jpg --update --only=tone 2>&1 | grep -v shoulder | tail -1; done
bash tools/3d/match/full.sh $name SKIN_MAPS=out/$dst "$@"
python3 tools/3d/match/gridf.py $ref $V/$prev.jpg $V/$name.jpg
