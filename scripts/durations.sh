#!/usr/bin/env bash
# Write each episode's ffprobe duration (whole seconds) back into channels.json.
set -euo pipefail
cd "$(dirname "$0")/.."
J=data/channels.json; D='{}'
for src in $(jq -r '.[].episodes[].src' "$J"); do
  s=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
  D=$(jq --arg k "$src" --argjson v "$s" '.[$k] = ($v | floor)' <<<"$D")
done
jq --argjson d "$D" 'map(.episodes |= map(.duration = $d[.src]))' "$J" > "$J.tmp" && mv "$J.tmp" "$J"
jq -r '.[].episodes[] | "\(.src)  \(.duration)s"' "$J"
