#!/usr/bin/env bash
# Runner for asm-defuse. Exit contract: 0 ran / 1 failed / 3 skipped-cannot-run / 4 not-installed.
# Runs our own def-use analyser built on ASM 9.8 (src/ in this folder).
set -u
cd "$(dirname "$0")/../../../java" || exit 1
command -v mvn >/dev/null 2>&1 || exit 4
OUT="../Tool-Triggering-Synthetic-Data/java/asm-defuse/out"
mkdir -p "$OUT"
{ mvn -B -Pasm-defuse clean process-classes; } > "$OUT/asm-defuse.log" 2>&1 || { tail -40 "$OUT/asm-defuse.log"; exit 1; }
grep -E "^asm-defuse:" "$OUT/asm-defuse.log"
exit 0
