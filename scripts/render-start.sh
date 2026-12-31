#!/usr/bin/env bash
set -eu
export CORS_ORIGIN="${CORS_ORIGIN:-${RENDER_EXTERNAL_URL:?Set CORS_ORIGIN}}"
export PORT="${PORT:-10000}"
: "${MONGO_URI:?Add MONGO_URI in Render Environment}"
: "${JWT_SECRET:?Missing JWT_SECRET}"
: "${JWT_REFRESH_SECRET:?Missing JWT_REFRESH_SECRET}"
( cd ml && exec env -u MONGO_URI -u JWT_SECRET -u JWT_REFRESH_SECRET python -m uvicorn main:app --host 127.0.0.1 --port 8000 ) &
ml=$!
node dist/server.js &
api=$!
shutdown() {
  kill -TERM "$api" "$ml" 2>/dev/null || true
  wait || true
}
trap 'shutdown; exit 0' TERM INT
wait -n "$ml" "$api" || true
shutdown
exit 1
