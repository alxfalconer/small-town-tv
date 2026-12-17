#!/usr/bin/env bash
# Encode a master for the web and swap it in: scripts/ingest.sh <master file> <episode number>
# Output: public/media/epNN.mp4, set as the episode's src in episodes.json (1080p max, H.264 + AAC, 2s keyframes for fast seeks, faststart).
set -euo pipefail
cd "$(dirname "$0")/.."
[ $# -eq 2 ] || { echo "usage: $0 <master> <ep>"; exit 1; }
J=data/episodes.json
jq -e --argjson ep "$2" 'any(.[]; .ep == $ep)' "$J" >/dev/null || { echo "no episode $2 in $J"; exit 1; }
src=public/media/ep$(printf %02d "$2").mp4
mkdir -p public/media
ffmpeg -nostdin -y -hide_banner -loglevel warning -stats -i "$1" \
  -map 0:v:0 -map 0:a:0 -vf "scale=-2:'min(1080,ih)'" \
  -c:v libx264 -preset slow -crf 21 -maxrate 5M -bufsize 10M -profile:v high -pix_fmt yuv420p -force_key_frames 'expr:gte(t,n_forced*2)' \
  -c:a aac -b:a 160k -ac 2 -movflags +faststart "$src.tmp.mp4"
mv "$src.tmp.mp4" "$src"
jq --argjson ep "$2" --arg s "$src" 'map(if .ep == $ep then .src = $s else . end)' "$J" > "$J.tmp" && mv "$J.tmp" "$J" # durations.sh below re-tidies the file
echo "$src  $(du -h "$src" | cut -f1)"
bash scripts/durations.sh | grep -F "$src"
