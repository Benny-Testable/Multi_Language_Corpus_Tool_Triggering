#!/usr/bin/env bash
set -euo pipefail
# shellcheck source=lib.sh
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/lib.sh"

if [[ ! -x "$PY_PYTHON" ]] || [[ ! -d "$TS_APP/node_modules" ]]; then
  bash "$REPO_ROOT/scripts/build.sh"
fi

PY_ADAPTER_PID=""
cleanup() {
  if [[ -n "$PY_ADAPTER_PID" ]]; then
    kill "$PY_ADAPTER_PID" 2>/dev/null || true
    wait "$PY_ADAPTER_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT

wait_http() {
  local url="$1"
  local label="$2"
  for _ in $(seq 1 60); do
    if curl -sf "$url" >/dev/null; then
      echo "[test] $label is up ($url)"
      return 0
    fi
    sleep 0.5
  done
  echo "[test] FATAL: $label did not become healthy at $url" >&2
  return 1
}

export ORDERLAB_PYTHON_GATEWAY_URL="${ORDERLAB_PYTHON_GATEWAY_URL:-http://127.0.0.1:18080}"
export ORDERLAB_PYTHON_ORDER_URL="${ORDERLAB_PYTHON_ORDER_URL:-http://127.0.0.1:18081}"
export ORDERLAB_PYTHON_PRICING_URL="${ORDERLAB_PYTHON_PRICING_URL:-http://127.0.0.1:18082}"

echo "[test] Starting Python HTTP adapters"
"$PY_PYTHON" "$PY_APP/services/run_python_services.py" &
PY_ADAPTER_PID=$!

wait_http "$ORDERLAB_PYTHON_GATEWAY_URL/health" "Python gateway adapter"
wait_http "$ORDERLAB_PYTHON_ORDER_URL/health" "Python order adapter"
wait_http "$ORDERLAB_PYTHON_PRICING_URL/health" "Python pricing adapter"

echo "[test] Python pytest"
(
  cd "$PY_APP"
  "$PY_PYTHON" -m pytest -q
)

echo "[test] TypeScript mocha (integration tests on by default; set ORDERLAB_SKIP_PYTHON_INTEGRATION=1 to skip)"
export TS_APP
export REPO_ROOT
bash "$REPO_ROOT/Tool-Triggering-Synthetic-Data/typescript/mocha/run_mocha.sh"

echo "[test] OK"