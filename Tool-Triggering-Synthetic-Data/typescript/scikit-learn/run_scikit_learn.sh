#!/usr/bin/env bash
# defect-risk runner -- branch TS-152 (Node 22, bun, Microservices).
# TypeScript port of the former scikit-learn wrapper: no Python, no virtualenv, no pip. See defect_probability.ts for
# what differs from the scikit-learn version (own isolation forest; no supervised branch).
set -euo pipefail
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
mkdir -p "$REPO_ROOT/reports"
cd "$TS_APP"
mkdir -p reports
"$TS_APP/node_modules/.bin/ts-node "Tool-Triggering-Synthetic-Data/typescript/scikit-learn/defect_probability.ts"
