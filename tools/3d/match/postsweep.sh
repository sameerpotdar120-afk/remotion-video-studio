#!/bin/bash
# postsweep.sh <tag> <t> "name:K=V|K=V" ...   re-run post.py on an existing raw render with overrides, print gridf all
cd "$(dirname "$0")/../../.."; V=${V:-out/frames}; S=${S:-/tmp}; REFDIR=${REFDIR:-refs}
tag=$1; t=$2; shift 2
E=$(tr ' ' '\n' < $V/$tag.env | grep -v '^SKIN_MAPS' | tr '\n' ' ')
for o in "$@"; do n=${o%%:*}; kv=${o#*:}
  env $E SKIN_MAPS=out/3d_cache_$tag ${kv//|/ } python3 tools/3d/post.py $V/$tag.png $S/pp_$n.jpg > /dev/null 2>&1
  echo "$n $(python3 tools/3d/match/gridf.py $REFDIR/ref_$t.png $S/pp_$n.jpg | grep -oE 'all [0-9.]+ +sky\([0-9]+\) [0-9.]+ +rest [0-9.]+') [$kv]"
done
