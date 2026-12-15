#!/bin/bash
# Fetch the skill submodules so the skills linked under .claude/skills work.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-.}"

# A submodule is fetched when its folder has no checkout yet
if git submodule status | grep -q '^-'; then
  git submodule update --init --recursive
fi
