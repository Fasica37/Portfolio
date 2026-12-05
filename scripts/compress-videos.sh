#!/usr/bin/env bash
# Re-encodes the demo videos in src/assets/videos to a small web size.
# Needs ffmpeg:  brew install ffmpeg
# Originals stay recoverable from git history. A file is only replaced if the result is smaller.
set -euo pipefail

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ffmpeg is not installed. Run: brew install ffmpeg" >&2
  exit 1
fi

cd "$(dirname "$0")/../src/assets/videos"

for f in *.mp4; do
  tmp="$(mktemp -t demo).mp4"
  # Max 720px wide (never upscaled), H.264, quality 30, mono 64 kbps audio, starts playing before it finishes loading.
  ffmpeg -y -loglevel error -i "$f" \
    -vf "scale='min(720,iw)':-2" \
    -c:v libx264 -crf 30 -preset slow -pix_fmt yuv420p -movflags +faststart \
    -c:a aac -b:a 64k -ac 1 "$tmp"
  before=$(stat -f%z "$f")
  after=$(stat -f%z "$tmp")
  if [ "$after" -lt "$before" ]; then
    mv "$tmp" "$f"
    echo "$f: $((before / 1024 / 1024)) MB -> $((after / 1024 / 1024)) MB"
  else
    rm "$tmp"
    echo "$f: already small, left as it is"
  fi
done
