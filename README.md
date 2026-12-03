# Combinationlanguage_corpus_tool

Polyglot monorepo combining the Python (PY-146 / 3.12) and TypeScript (TS-152 / Node 22) corpus branches.

## Layout

| Path | Purpose |
|------|---------|
| `apps/python/` | Python workspace (domain, services, tests, setuptools/pip) |
| `apps/typescript/` | TypeScript workspace (domain, services, tests, Bun/npm workspaces) |
| `Tool-Triggering-Synthetic-Data/` | Shared synthetic tool-triggering runners and manifests |
| `infra/` | Cloud/Kubernetes/Terraform templates |
| `.github/workflows/` | `python-ci.yml` and `typescript-ci.yml` |

## Python app

```bash
cd apps/python
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements-runtime.txt -r requirements-dev.txt
.venv/Scripts/python -m pip install -e .
.venv/Scripts/python -m pytest -q
```

## TypeScript app

Package manager: **Bun 1.3.13** (see `apps/typescript/PACKAGE-MANAGER.md`).

```bash
cd apps/typescript
bun install --frozen-lockfile
bun test
```

## Integration note

Python and TypeScript are **parallel implementations** of the same evaluation corpus. There is **no runtime Python↔TypeScript service API** in this repository; each language runs and is tested independently.