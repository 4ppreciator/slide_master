#!/bin/bash
# Fetch the skill submodules so the skills linked under .claude/skills work.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-.}"

# A submodule is fetched when its folder has no checkout yet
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
