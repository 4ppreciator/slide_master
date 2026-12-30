#!/usr/bin/env bash
# Export a frontend-slides HTML deck to PDF with this environment's Playwright.
#
# The skill's own scripts/export-pdf.sh installs the latest Playwright and
# downloads Chromium on every run, which clashes with the preinstalled browser
# here. This wrapper runs the same export code (taken from that script at run
# time) against the global Playwright instead.
#
# Usage: tools/frontend-slides-pdf.sh <deck.html> [out.pdf] [--compact]
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/skills/frontend-slides/scripts/export-pdf.sh"
PW="$(npm root -g)/playwright"

COMPACT=false
ARGS=()
for a in "$@"; do
  if [ "$a" = "--compact" ]; then COMPACT=true; else ARGS+=("$a"); fi
done
[ "${#ARGS[@]}" -ge 1 ] || { echo "Usage: $0 <deck.html> [out.pdf] [--compact]" >&2; exit 1; }

IN="$(cd "$(dirname "${ARGS[0]}")" && pwd)/$(basename "${ARGS[0]}")"
OUT="${ARGS[1]:-${IN%.html}.pdf}"
OUT="$(cd "$(dirname "$OUT")" && pwd)/$(basename "$OUT")"
if $COMPACT; then W=1280; H=720; else W=1920; H=1080; fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
sed -n "/^cat > \"\$TEMP_SCRIPT\" << 'EXPORT_SCRIPT'$/,/^EXPORT_SCRIPT$/p" "$SRC" | sed '1d;$d' > "$TMP/export-slides.mjs"
[ -s "$TMP/export-slides.mjs" ] || { echo "Could not read the export code from $SRC" >&2; exit 1; }
# The export code captures each slide ~0.5s after switching, mid-animation (faded text, empty bars).
# Open the page with prefers-reduced-motion so decks (the skill requires reduced-motion support)
# render their final state.
sed -i "s/const page = await browser.newPage({/const page = await browser.newPage({ reducedMotion: 'reduce',/" "$TMP/export-slides.mjs"
grep "reducedMotion: 'reduce'" "$TMP/export-slides.mjs" >/dev/null || echo "warning: could not enable reduced motion; slides may be captured mid-animation" >&2
echo '{ "name": "slide-export", "private": true, "type": "module" }' > "$TMP/package.json"
mkdir -p "$TMP/node_modules" && ln -s "$PW" "$TMP/node_modules/playwright"

node "$TMP/export-slides.mjs" "$(dirname "$IN")" "$(basename "$IN")" "$OUT" "$TMP/shots" "$W" "$H"
