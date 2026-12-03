# semgrep-perf-static

Performance anti-pattern detection using Semgrep rules.

This tool is run by the platform's common analyzer internally. No `run.sh` is needed; the platform invokes semgrep with performance-focused rulesets. This folder holds test data and trigger metadata only.

## What it detects

- N+1 query patterns
- Unbounded loops over collections
- Synchronous I/O on hot paths
