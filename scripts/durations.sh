#!/usr/bin/env bash
# Write each episode's ffprobe duration (whole seconds) back into episodes.json (episodes with a src).
set -euo pipefail
cd "$(dirname "$0")/.."
J=data/episodes.json; D='{}'
for src in $(jq -r '.[] | select(.src) | .src' "$J"); do
  s=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
  D=$(jq --arg k "$src" --argjson v "$s" '.[$k] = ($v | floor)' <<<"$D")
done
jq -c --argjson d "$D" 'map(if .src then .duration = $d[.src] else . end)' "$J" | sed -e 's/^\[/[\n  /' -e 's/},{/},\n  {/g' -e 's/\]$/\n]/' > "$J.tmp" && mv "$J.tmp" "$J"
jq -r '.[] | select(.src) | "\(.src)  \(.duration)s"' "$J"
