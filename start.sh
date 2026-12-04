#!/usr/bin/env bash
# Serve Flappy Kiro from app/ (or ascii/ with: ./start.sh ascii) on http://localhost:8080 and open it in the browser.
set -euo pipefail

PORT=8080
URL="http://localhost:${PORT}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DIR="app"
[[ "${1:-}" == "ascii" ]] && DIR="ascii"

# Open the browser once the server has had a moment to start.
(
  sleep 1
  xdg-open "$URL" >/dev/null 2>&1 || echo "Could not open a browser. Visit $URL manually."
) &

echo "Serving ${ROOT}/${DIR} at ${URL} (Ctrl+C to stop)"
exec python3 -m http.server "$PORT" --directory "${ROOT}/${DIR}"
