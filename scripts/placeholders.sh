#!/usr/bin/env bash
# One placeholder per episode with a src, at its episodes.json duration: 426x240, title + timecode, quiet tone.
set -euo pipefail
cd "$(dirname "$0")/.."
FF=$(command -v /opt/homebrew/opt/ffmpeg-full/bin/ffmpeg || command -v ffmpeg) # needs drawtext
FONT=${FONT:-/System/Library/Fonts/Menlo.ttc}
TXT=$(mktemp); trap 'rm -f "$TXT"' EXIT
mkdir -p public/media
jq -r '.[] | select(.src) | [.ep, .title, .duration, .src] | @tsv' data/episodes.json |
while IFS=$'\t' read -r ep title dur src; do
  echo "EP $ep — $title" > "$TXT" # textfile sidesteps drawtext escaping
  "$FF" -nostdin -y -loglevel error \
    -f lavfi -i "color=c=0x16161c:s=426x240:r=10:d=$dur" \
    -f lavfi -i "sine=f=220:d=$dur,volume=0.04" \
    -vf "drawtext=fontfile=$FONT:textfile=$TXT:fontcolor=white:fontsize=20:x=(w-tw)/2:y=90,drawtext=fontfile=$FONT:text='%{pts\:hms}':fontcolor=0xbbbbbb:fontsize=18:x=(w-tw)/2:y=130" \
    -c:v libx264 -preset veryfast -crf 36 -pix_fmt yuv420p -profile:v main -g 100 \
    -c:a aac -b:a 32k -ac 1 -movflags +faststart -shortest "$src"
  echo "$src  ${dur}s"
done
