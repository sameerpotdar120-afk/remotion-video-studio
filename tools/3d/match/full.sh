#!/bin/bash
# usage: full.sh name "ENV=... ENV=..."   (full frame + steel + thread passes + post), from repo
cd "$(dirname "$0")/../../.."
V=${V:-out/frames}; B=${BLENDER:-blender}; n=$1; shift
echo "$@" > $V/$n.env
env "$@" $B -b --factory-startup -P tools/3d/scene_v2.py -- $V/$n.png 100 64 > $V/$n.log 2>&1 && \
env "$@" STEEL_MASK=1 $B -b --factory-startup -P tools/3d/scene_v2.py -- $V/${n}_steel.png 100 16 >> $V/$n.log 2>&1 && \
env "$@" THREAD_MASK=1 $B -b --factory-startup -P tools/3d/scene_v2.py -- $V/${n}_thread.png 100 16 >> $V/$n.log 2>&1 && \
env "$@" python3 tools/3d/post.py $V/$n.png $V/$n.jpg > $V/${n}post.log 2>&1
echo "EXIT $?" > $V/$n.done
