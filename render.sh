#!/bin/bash
# usage: render.sh <kitdir> <before|after>
cd "$1" || exit 1
OUT=/Users/kaiser/workspace/ds-cinetic-storyboard/reels/$2
mkdir -p "$OUT"
for r in type turns fx camera ui hosts objects grounds designs; do
  npx remotion render src/index.ts library-$r "$OUT/$r.mp4" --scale=0.5 --crf=26 --concurrency=6 --log=error >> "$OUT/render.log" 2>&1
  echo "$r $?" >> "$OUT/render.log"
done
echo ALLDONE >> "$OUT/render.log"
