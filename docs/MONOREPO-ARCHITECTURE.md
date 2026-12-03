# Monorepo architecture

This repository combines the Python **PY-146** and TypeScript **TS-152** corpus branches on a single default branch (`PY_V312_TS_V22`). The layout keeps each language in its own workspace while sharing root tooling, datasets, and CI.

## Top-level map

| Path | Role |
|------|------|
| `apps/python/` | Setuptools/pip workspace: domain, services, pytest tests |
| `apps/typescript/` | Bun/npm workspaces: domain, integration services, Mocha tests |
| `Tool-Triggering-Synthetic-Data/python/` | Python synthetic tool runners (`ruff`, `bandit`, …) |
| `Tool-Triggering-Synthetic-Data/typescript/` | TypeScript synthetic tool runners (`eslint`, `vitest`, …) |
| `dataset.json` | Combined metadata (`python` and `typescript` keys) |
| `Makefile` / `scripts/` | Root `make build` and `make test` |
| `.github/workflows/ci.yml` | Unified CI for both apps |
| `docs/compliance/` | Secret scanning map and SOC inventory (no attestation) |

## Runtime integration model

- **Python** owns business logic in `apps/python/services/*` and exposes stdlib HTTP adapters via `run_python_services.py` (ports `18080–18082`).
- **TypeScript** deployable packages under `apps/typescript/services/*` act as an HTTP client layer using `@orderkit/clients`; they do not duplicate Python pricing/order rules.
- **`@orderkit/domain`** remains a TypeScript corpus package for static analysis and unit tests; it is documented separately under `apps/typescript/packages/domain/README.md`.

## What stays out of the language roots

Shared files live at the repository root (compliance docs, security/performance fixture trees, infra templates). Language-specific configs (`pyproject.toml`, `bun.lock`, etc.) stay under the matching `apps/*` tree—not interleaved at the root.

## Related docs

- Root [`README.md`](../README.md) — quick start and REST surface table
- Root [`README.md`](../README.md) — `make build` / `make test` summary
- [`compliance/SECRET-SCANNING.md`](compliance/SECRET-SCANNING.md) — six project roots and scanner wiring