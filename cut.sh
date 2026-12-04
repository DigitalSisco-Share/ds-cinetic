#!/bin/bash
# Cut every library piece out of its reel, for both versions: a looping clip and a 6-frame storyboard strip.
# usage: cut.sh   (reads pieces.json and reels/{orig,ds}/<reel>.mp4)
cd "$(dirname "$0")" || exit 1
mkdir -p clips strips
node -e '
const p = require("./pieces.json");
for (const x of p) console.log([x.name, x.reel, x.from, x.to].join(" "));
' | while read -r name reel from to; do
  for v in orig ds; do
    src="reels/$v/$reel.mp4"
    [ -f "$src" ] || { echo "missing $src"; continue; }
    ss=$(node -e "console.log(($from/30).toFixed(4))")
    dur=$(node -e "console.log((($to-$from+1)/30).toFixed(4))")
    ffmpeg -loglevel error -y -ss "$ss" -t "$dur" -i "$src" -an -vf "scale=640:-2" -c:v libx264 -crf 27 -preset veryfast -pix_fmt yuv420p -movflags +faststart "clips/$reel-$name.$v.mp4" < /dev/null
    # six frames evenly across the piece, in one row
    n=$((to - from + 1)); step=$(( n / 6 )); [ "$step" -lt 1 ] && step=1
    ffmpeg -loglevel error -y -ss "$ss" -t "$dur" -i "$src" -vf "select='not(mod(n\,$step))',scale=320:-2,tile=6x1:padding=4:color=0xFFF8ED" -frames:v 1 -q:v 4 "strips/$reel-$name.$v.jpg" < /dev/null
  done
done
echo CUTDONE
