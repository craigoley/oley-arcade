#!/usr/bin/env bash
# Probe the live site. Prints one line per check; exits 1 when any check still fails after its retries.
# Usage: scripts/live-check.sh [base-url]
set -u
BASE="${1:-https://oleyarcade.com}"
TRIES="${LIVE_CHECK_TRIES:-3}"
WAIT="${LIVE_CHECK_WAIT_SECONDS:-20}"
body="$(mktemp)"
trap 'rm -f "$body"' EXIT
failed=0

# check <name> <path> <command that reads the response body on stdin and succeeds when it is right>
check() {
  local name="$1" path="$2" code why
  shift 2
  for ((i = 1; i <= TRIES; i++)); do
    code="$(curl -sS -L --max-time 20 -o "$body" -w '%{http_code}' "$BASE$path" 2>/dev/null)"
    if [[ "$code" != 200 ]]; then
      why="HTTP $code"
    elif ! "$@" < "$body" > /dev/null 2>&1; then
      why="HTTP 200 with the wrong content"
    else
      echo "ok: $name ($path)"
      return
    fi
    ((i < TRIES)) && sleep "$WAIT"
  done
  echo "FAILED: $name ($path): $why, $TRIES tries"
  failed=1
}

# is_image: the body starts like a PNG or a JPEG
is_image() { head -c 4 | od -An -tx1 | tr -d ' \n' | grep -qE '^(89504e47|ffd8ff)'; }



check "home page" "/" grep -q "Welcome to OleyArcade"
# The home page names its share image, and the address carries a build hash, so read it from the page.
# $body still holds the page that the check above fetched, with its retries, so nothing here can fail on its own.
image="$(grep -oE '<meta property="og:image" content="[^"]+"' "$body" | head -1 | sed -E 's/.*content="([^"]+)"/\1/; s#^https?://[^/]+##; s/&amp;/\&/g')"
check "share image" "${image:-/no-share-image-on-the-home-page}" is_image
check "app manifest" "/manifest.webmanifest" jq -e ".name"

exit "$failed"
