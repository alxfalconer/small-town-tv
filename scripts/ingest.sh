#!/usr/bin/env bash
# Encode a master for the web and swap it in: scripts/ingest.sh <master file> <episode number>
# Output: the episode's src from channels.json (1080p max, H.264 + AAC, 2s keyframes for fast seeks, faststart).
set -euo pipefail
cd "$(dirname "$0")/.."
[ $# -eq 2 ] || { echo "usage: $0 <master> <ep>"; exit 1; }
src=$(jq -r --argjson ep "$2" '.[].episodes[] | select(.ep == $ep) | .src' data/channels.json)
[ -n "$src" ] || { echo "no episode $2 in data/channels.json"; exit 1; }
ffmpeg -nostdin -y -hide_banner -loglevel warning -stats -i "$1" \
  -map 0:v:0 -map 0:a:0 -vf "scale=-2:'min(1080,ih)'" \
  -c:v libx264 -preset slow -crf 21 -maxrate 5M -bufsize 10M -profile:v high -pix_fmt yuv420p -force_key_frames 'expr:gte(t,n_forced*2)' \
  -c:a aac -b:a 160k -ac 2 -movflags +faststart "$src.tmp.mp4"
mv "$src.tmp.mp4" "$src"
echo "$src  $(du -h "$src" | cut -f1)"
bash scripts/durations.sh | grep -F "$src"
