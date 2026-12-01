#!/bin/sh
# Rebuild site/talk/george-martin-talk.pdf from the reveal.js deck.
# Serves site/ on localhost and prints ?print-pdf with headless Chrome over the
# DevTools protocol (tools/print-pdf.mjs, needs Node 22+). Run after editing the deck.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${PORT:-8767}"
cd "$ROOT/site"
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER' EXIT
sleep 1
node "$ROOT/tools/print-pdf.mjs" "http://127.0.0.1:$PORT/talk/?print-pdf" "$ROOT/site/talk/george-martin-talk.pdf" 1280 720
echo "Wrote site/talk/george-martin-talk.pdf"
