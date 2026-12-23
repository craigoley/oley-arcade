#!/usr/bin/env bash
# Probe the live site. Prints one line per check; exits 1 when any check still fails after its retries.
# Usage: scripts/live-check.sh [base-url]
set -u
BASE="${1:-https://oleyarcade.com}"
TRIES="${LIVE_CHECK_TRIES:-3}"
WAIT="${LIVE_CHECK_WAIT_SECONDS:-20}"
scratch="$(mktemp -d)" || exit 1
trap 'rm -f -- "$scratch"/*; rmdir -- "$scratch"' EXIT
body="$scratch/body"
: > "$body"
failed=0

# check <name> <path, or a whole address> <command that reads the response body on stdin and succeeds when it is right>
check() {
  local name="$1" path="$2" url code why i
  shift 2
  url="$path"
  [[ "$path" == http* ]] || url="$BASE$path"
  for ((i = 1; i <= TRIES; i++)); do
    if ! code="$(curl -sS -L --max-time 20 -o "$body" -w '%{http_code} %{content_type}' "$url" 2>/dev/null)"; then
      why="the transfer did not finish (HTTP ${code%% *})"
    elif [[ "${code%% *}" != 200 ]]; then
      why="HTTP ${code%% *}"
    elif ! "$@" < "$body" > /dev/null 2>&1; then
      why="HTTP 200 with the wrong content (${code#* }, $(wc -c < "$body") bytes)"
    else
      echo "ok: $name ($path)"
      return
    fi
    ((i < TRIES)) && sleep "$WAIT"
  done
  echo "FAILED: $name ($path): $why, $TRIES tries"
  failed=1
}

# is_home: the page's own heading, because the layout alone also carries the name
is_home() { local page; page="$(cat)"; grep -q "OleyArcade" <<<"$page" && grep -q "Welcome to" <<<"$page"; }

is_html() { grep -qi '<html'; }

# is_image: a whole PNG or JPEG, from its first bytes to its end marker, so an empty or cut file fails
is_image() { local hex; hex="$(od -An -v -tx1 | tr -d ' \n')"; [[ "$hex" =~ ^89504e470d0a1a0a.*49454e44ae426082$ || "$hex" =~ ^ffd8ff.*ffd9$ ]]; }

check "home page" "/" is_home
# The home page names its share image, and the address carries a build hash, so read it from the page.
# $body still holds the page that the check above fetched, with its retries, so nothing here can fail on its own.
image="$(grep -oE '<meta property="og:image" content="[^"]+"' "$body" | head -1 | sed -E 's/.*content="([^"]+)"/\1/; s/&amp;/\&/g')"
check "share image" "${image:-/no-share-image-on-the-home-page}" is_image
check "app manifest" "/manifest.webmanifest" jq -e '.name | strings | length > 0'

# Read the game card fields in source order, allowing the quoted URL to wrap onto the next line.
game_page="$(dirname "$0")/../app/page.tsx"
probes="$(awk '
  /^[[:space:]]*const[[:space:]]+games[[:space:]]*=[[:space:]]*\[/ { in_games = 1; next }
  in_games && /^[[:space:]]*\]/ { exit }
  !in_games { next }

  {
    if (sub(/^[[:space:]]*url:[[:space:]]*/, "")) kind = "link"
    else if (sub(/^[[:space:]]*screenshotUrl:[[:space:]]*/, "")) kind = "screenshot"
    if ($0 ~ /^[[:space:]]*$/) next

    if (kind && match($0, /^[[:space:]]*"[^"]+"/)) {
      url = substr($0, RSTART, RLENGTH)
      sub(/^[[:space:]]*"/, "", url)
      sub(/"$/, "", url)
      if (kind == "screenshot" || url ~ /^https?:\/\//) print kind "\t" url
    }
    kind = ""
  }
' "$game_page")" || probes=""

found_link=0
probe_count=0
while IFS=$'\t' read -r kind url; do
  case "$kind" in
    link) name="game link"; judge=is_html; found_link=1 ;;
    screenshot) name="game screenshot"; judge=is_image ;;
    *) continue ;;
  esac

  (
    body="$scratch/body.$probe_count"
    failed=0
    check "$name" "$url" "$judge"
    exit "$failed"
  ) > "$scratch/report.$probe_count" &
  pids[probe_count]=$!
  ((probe_count += 1))
done <<< "$probes"

if (( ! found_link )); then
  echo 'FAILED: game list: no game links found in app/page.tsx'
  failed=1
fi

# Each job has its own response and report, so slow probes can run together without reordering output.
for ((i = 0; i < probe_count; i++)); do
  wait "${pids[i]}" || failed=1
  cat "$scratch/report.$i"
done

exit "$failed"
