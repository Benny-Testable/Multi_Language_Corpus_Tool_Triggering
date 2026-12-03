#!/usr/bin/env bash
set -euo pipefail
# shellcheck source=lib.sh
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/lib.sh"

echo "[build] Python (CPython 3.12.11, pip 26.2.1)"
if [[ ! -x "$PY_PYTHON" ]]; then
  if command -v python3.12 >/dev/null 2>&1; then
    python3.12 -m venv "$PY_VENV"
  else
    python3 -m venv "$PY_VENV"
  fi
  "$PY_PYTHON" -m pip install --upgrade "pip==26.2.1"
  "$PY_PYTHON" -m pip install -r "$PY_APP/requirements-runtime.txt" -r "$PY_APP/requirements-dev.txt"
  "$PY_PYTHON" -m pip install -e "$PY_APP"
fi

echo "[build] TypeScript (Bun 1.3.13)"
(
  cd "$TS_APP"
  bun install --frozen-lockfile
)

echo "[build] TypeScript compile (tsc)"
export TS_APP
export REPO_ROOT
bash "$REPO_ROOT/Tool-Triggering-Synthetic-Data/typescript/typescript/run_tsc.sh"

echo "[build] OK"