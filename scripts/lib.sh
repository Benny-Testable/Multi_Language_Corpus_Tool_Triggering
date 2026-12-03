#!/usr/bin/env bash
# Shared paths for monorepo build/test scripts (bash / CI / Git Bash).
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
export PY_APP="$REPO_ROOT/apps/python"
export TS_APP="$REPO_ROOT/apps/typescript"
export PY_VENV="$PY_APP/.venv"
export PY_PYTHON="${PY_VENV}/bin/python"