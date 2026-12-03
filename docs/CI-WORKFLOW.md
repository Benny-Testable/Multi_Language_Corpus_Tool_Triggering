# CI workflow (`PY_V312_TS_V22`)

Workflow file: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)  
Workflow name: `PY_V312_TS_V22`

## Triggers

Runs on **push** and **pull_request** targeting:

- `PY_V312_TS_V22` (primary)
- Legacy corpus branches: `PY-146`, `PY_V312_SETUPTOOLS_PIP_MICRO_130_METRICS`, `TS-152`, `TS_V22_ESBUILD_BUN_MICRO`

Also supports **workflow_dispatch** for manual runs.

Pull requests into `PY_V312_TS_V22` receive the same gate as direct pushes, including gitleaks on the PR head revision.

## Job overview (`monorepo`)

Single job on `ubuntu-latest`, roughly in this order:

1. **Checkout** (`fetch-depth: 0` for history-aware tooling downstream).
2. **gitleaks** — full-repo secret scan (default gitleaks rules).
3. **Python toolchain** — uv-managed CPython 3.12.11 venv under `apps/python/`.
4. **Node 22 + Bun 1.3.13** — TypeScript workspace install path matches local Bun pin.
5. **`make build`** — root `scripts/build.sh`.
6. **opengrep + Trivy** — installed for corpus tool steps.
7. **`make test`** — starts Python HTTP adapters, health waits, pytest, Mocha/integration.
8. **Cross-file audits** — `full_check.py` and `full_check.ts` under `Tool-Triggering-Synthetic-Data/`.
9. Additional corpus tool steps as defined in the remainder of `ci.yml`.

## Scheduled security

[`scheduled-security.yml`](../.github/workflows/scheduled-security.yml) runs **trufflehog** on a weekly cron (and on relevant branch events). It complements push/PR gitleaks; see [`compliance/SECRET-SCANNING.md`](compliance/SECRET-SCANNING.md).

## Related docs

- [`BUILD-AND-TEST.md`](BUILD-AND-TEST.md) — what `make build` / `make test` do locally (when merged)
- [`compliance/SECRET-SCANNING.md`](compliance/SECRET-SCANNING.md) — six project roots and scanner map