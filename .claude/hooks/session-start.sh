#!/bin/bash
# Prepare the skills linked under .claude/skills: fetch the submodules, then
# install what their scripts need. Every step is skipped when already done.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-.}"
SK="$PWD/skills"

# Submodules: fetch any whose folder has no checkout yet
if git submodule status | grep '^-' >/dev/null; then
  git submodule update --init --recursive
fi

# Pretendard: the design-pick templates load it from cdn.jsdelivr.net, which
# this environment blocks, so install it as a system font from npm instead.
if ! fc-list | grep -i pretendard >/dev/null; then
  tmp="$(mktemp -d)"
  (cd "$tmp" && npm pack pretendard@1.3.9 --silent >/dev/null && tar xzf pretendard-1.3.9.tgz)
  mkdir -p /usr/local/share/fonts/pretendard
  cp "$tmp"/package/dist/public/static/*.otf /usr/local/share/fonts/pretendard/
  rm -rf "$tmp"
  fc-cache -f /usr/local/share/fonts/pretendard >/dev/null
fi

# Python packages for kami (PDF render, page checks) and huashu-design
# (screenshots). playwright is pinned to the preinstalled browser's version.
if ! python3 -c "import weasyprint, pymupdf, playwright, PIL, pptx, pypdfium2" 2>/dev/null; then
  python3 -m pip install --break-system-packages -q \
    weasyprint==70.0 pymupdf==2.3 playwright==1.63.0 pillow python-pptx pypdfium2
fi

# huashu-design: Node packages for PPTX/PDF export. Its lockfile pins an older
# Playwright than the preinstalled browser, so install only pptxgenjs and
# pdf-lib and link the global Playwright in their place.
HD="$SK/huashu-design"
if [ -d "$HD" ] && [ ! -e "$HD/node_modules/pptxgenjs" ]; then
  tmp="$(mktemp -d)"
  (cd "$tmp" && npm init -y >/dev/null \
    && npm install --ignore-scripts --no-audit --no-fund pptxgenjs@4.0.1 pdf-lib@1.17.1 >/dev/null)
  ln -s "$(npm root -g)/playwright" "$tmp/node_modules/playwright"
  rm -rf "$HD/node_modules"
  mv "$tmp/node_modules" "$HD/node_modules"
  rm -rf "$tmp"
fi

# kami: CJK serif fonts from the repository (its download mirrors are blocked
# here) and the MathJax runtime from npm.
KAMI="$SK/kami"
if [ -d "$KAMI" ]; then
  kfonts="${XDG_DATA_HOME:-$HOME/.local/share}/fonts/kami"
  if [ ! -f "$kfonts/SourceHanSerifKR-Regular.otf" ]; then
    mkdir -p "$kfonts"
    cp "$KAMI"/assets/fonts/TsangerJinKai02-W0*.ttf "$KAMI"/assets/fonts/SourceHanSerifKR-*.otf "$kfonts/"
    fc-cache -f "$kfonts" >/dev/null
  fi
  if [ ! -f "$KAMI/skills/kami/assets/fonts/SourceHanSerifKR-Regular.otf" ]; then
    bash "$KAMI/skills/kami/scripts/ensure-fonts.sh" >/dev/null
  fi
  if ! ls -d "${XDG_CACHE_HOME:-$HOME/.cache}"/kami/mathjax/*/ >/dev/null 2>&1; then
    bash "$KAMI/skills/kami/scripts/ensure_mathjax.sh" >/dev/null
  fi
fi
