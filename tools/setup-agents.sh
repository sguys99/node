#!/bin/sh
# 앱과 분리된 개발 도구 및 잠금 파일의 프로젝트 스킬을 복원한다.
set -eu
cd "$(dirname "$0")/.."
node -e 'if (parseInt(process.versions.node, 10) < 22) throw Error("Node 22 이상 필요")'
python3 -c 'import tomllib' || { echo "Python 3.11 이상 필요" >&2; exit 1; }

npx --yes skills@1.13.1 install --frozen-lockfile -a codex claude-code
python3 tools/check-agents.py

cache="$HOME/.cache/node-graph-tools"
npm install --ignore-scripts --no-save --prefix "$cache" \
  @playwright/cli@0.1.27 playwright@1.67.0-alpha-2026-12-17 axe-core@4.14.1
"$cache/node_modules/.bin/playwright" install chromium
"$cache/node_modules/.bin/playwright-cli" --version
node --test
