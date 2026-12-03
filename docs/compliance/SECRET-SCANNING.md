# Secret scanning (monorepo)

This combined repository exposes **six project roots** that senior review treats as separate scan targets:

| # | Project root | Purpose |
|---|--------------|---------|
| 1 | `apps/python/` | Python corpus application |
| 2 | `apps/typescript/` | TypeScript corpus application |
| 3 | `apps/python/services/` | Python microservice packages |
| 4 | `apps/typescript/services/` | TypeScript gateway/integration services |
| 5 | `Tool-Triggering-Synthetic-Data/python/` | Python tool-triggering runners |
| 6 | `Tool-Triggering-Synthetic-Data/typescript/` | TypeScript tool-triggering runners |

## CI (every push / PR)

The unified workflow **`.github/workflows/ci.yml`** runs **gitleaks** on the **full repository** after checkout (with `.gitleaks.toml` allowlisting planted analysis fixtures). That single scan covers all six project roots above.

## Scheduled (weekly history)

**`.github/workflows/scheduled-security.yml`** already runs **trufflehog** with `fetch-depth: 0` for **git history** across the repository (including removed secrets used as corpus evidence). This workflow is **not** duplicated on every CI push to avoid conflicting with the push/PR gitleaks gate.

## Local / pre-commit

**Root** `.pre-commit-config.yaml` defines **gitleaks** and **detect-secrets** for developers. Install from the repository root:

```bash
pre-commit install
pre-commit run --all-files
```

## Planted secrets

Fake credentials in `secrets-fixture.ts`, `sast_fixture.py`, and related analysis files are **intentional** tool targets. They are allowlisted in `.gitleaks.toml` only where the corpus requires them to remain detectable by local tools without blocking CI on fake values.