# semgrep-pii

PII detection using custom Semgrep rules.

This tool is run by the platform's compliance analyzer internally. No `run.sh` is needed; the platform invokes semgrep with PII-specific rulesets against the source tree. This folder holds test data and trigger metadata only.

## What it detects

- Hardcoded PII in source code
- PII logged without redaction
- PII passed to external services
