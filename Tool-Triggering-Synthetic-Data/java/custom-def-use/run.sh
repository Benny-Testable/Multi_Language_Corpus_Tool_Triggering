#!/usr/bin/env bash
# Runner for custom-def-use. Exit contract: 0 ran / 1 failed / 3 skipped-cannot-run / 4 not-installed.
# Runs our own analyser (src/ in this folder): source AST joined with JaCoCo line coverage, a line-level approximation.
set -u
cd "$(dirname "$0")/../../../java" || exit 1
command -v mvn >/dev/null 2>&1 || exit 4
OUT="../Tool-Triggering-Synthetic-Data/java/custom-def-use/out"
mkdir -p "$OUT"
{ mvn -B clean verify \
  && mvn -B -Pcustom-def-use clean process-classes; } > "$OUT/custom-def-use.log" 2>&1 || { tail -40 "$OUT/custom-def-use.log"; exit 1; }
grep -E "^custom-def-use:" "$OUT/custom-def-use.log"
exit 0
