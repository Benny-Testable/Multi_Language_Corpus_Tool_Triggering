#!/usr/bin/env bash
# Runner for spoon. Exit contract: 0 ran / 1 failed / 3 skipped-cannot-run / 4 not-installed.
# Runs our SpoonDefUse driver (src/ in this folder) on Spoon 10.4.2, the line that runs on JDK 11 (11.x needs JDK 17+).
set -u
cd "$(dirname "$0")/../../../java" || exit 1
command -v mvn >/dev/null 2>&1 || exit 4
OUT="../Tool-Triggering-Synthetic-Data/java/spoon/out"
mkdir -p "$OUT"
{ mvn -B -Pspoon clean process-classes; } > "$OUT/spoon.log" 2>&1 || { tail -40 "$OUT/spoon.log"; exit 1; }
grep -E "^spoon:" "$OUT/spoon.log"
exit 0
