#!/usr/bin/env bash
# Renders each scene to its own MP4, joins them losslessly and adds the
# soundtrack → out/vortigate-brand-film.mp4
# Optional: BROWSER=/path/to/chrome-headless-shell ./scripts/render.sh
# (use Remotion's own browser or a chrome-headless-shell; full Chrome builds
#  can produce tiled/garbled frames when capturing WebGL pages)
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out/parts
EXTRA=()
[ -n "${BROWSER:-}" ] && EXTRA+=(--browser-executable="$BROWSER")
SCENES=$(node -e "console.log(require('./src/timeline.json').scenes.map(s=>s.id).join(' '))")
: > out/parts/list.txt
for S in $SCENES; do
  if [ ! -f "out/parts/$S.mp4" ]; then
    echo "▶ rendering $S"
    npx remotion render src/index.js "$S" "out/parts/$S.tmp.mp4" --muted "${EXTRA[@]}"
    mv "out/parts/$S.tmp.mp4" "out/parts/$S.mp4"
  fi
  echo "file '$S.mp4'" >> out/parts/list.txt
done
ffmpeg -y -hide_banner -loglevel error -f concat -safe 0 -i out/parts/list.txt -c copy out/parts/video.mp4
ffmpeg -y -hide_banner -loglevel error -i out/parts/video.mp4 -i public/assets/soundtrack.wav \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart out/vortigate-brand-film.tmp.mp4
mv out/vortigate-brand-film.tmp.mp4 out/vortigate-brand-film.mp4
echo "✔ out/vortigate-brand-film.mp4"
