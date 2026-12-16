#!/bin/bash
# frame.sh <t> <daz> <src_cache> <tag> [ENV...]  next frame of the shot: cache from the previous frame, leg mask for this
# camera, first render, then two tone rounds. Scores in v5/frame_<tag>.log
cd "$(dirname "$0")/../../.."; V=${V:-out/frames}; t=$1; daz=$2; src=$3; tag=$4; shift 4
R=${REFDIR:-out/refvid}/ref_$t.png; S=$(cat ${REFDIR:-out/refvid}/${REFSIM:-sim}_$t.txt)
# the sky per frame: its height profile measured from the reference frame (deep blue grows as the camera tilts)
BGP=$(python3 tools/3d/match/skyprof.py $R)
E="SKIN_PIG=3.2 SCISSORS=0 CAM_SIM=$S CAM_DAZ=$daz BG_PROFILE=$BGP $*"
# never reuse a tag (Dec 17: a reused tag overwrote an older frame's env, log and legmask)
if ls $V/${tag}a.* >/dev/null 2>&1 || [ -e out/3d_cache_${tag}a ]; then echo "TAG $tag IN USE: refusing"; exit 1; fi
cp -r out/$src out/3d_cache_${tag}a
env $E python3 tools/3d/legmask.py out/3d_cache_${tag}a/legmask.png > /dev/null 2>&1
bash tools/3d/match/full.sh ${tag}a SKIN_MAPS=out/3d_cache_${tag}a $E
python3 tools/3d/match/gridf.py $R $V/${tag}a.jpg
bash tools/3d/match/round.sh $R ${tag}a 3d_cache_${tag}a 3d_cache_${tag}b ${tag}b $E
bash tools/3d/match/round.sh $R ${tag}b 3d_cache_${tag}b 3d_cache_${tag}c ${tag}c $E
