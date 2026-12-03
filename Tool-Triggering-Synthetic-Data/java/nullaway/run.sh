#!/usr/bin/env bash
# Runner for nullaway. Exit contract: 0 ran / 1 failed / 3 skipped-cannot-run / 4 not-installed.
# Runs NullAway 0.12.3 on Error Prone 2.31.0, as a compiler plugin.
set -u
cd "$(dirname "$0")/../../../java" || exit 1
command -v mvn >/dev/null 2>&1 || exit 4
OUT="../Tool-Triggering-Synthetic-Data/java/nullaway/out"
mkdir -p "$OUT"
{ mvn -B -Pnullaway clean compile; } > "$OUT/nullaway.log" 2>&1 || { tail -40 "$OUT/nullaway.log"; exit 1; }
grep -E "NullAway|BUILD SUCCESS" "$OUT/nullaway.log"
exit 0
