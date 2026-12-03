# Repository documentation index

Guides for the combined Python + TypeScript monorepo on `PY_V312_TS_V22`.

| Document | Description |
|----------|-------------|
| [MONOREPO-ARCHITECTURE.md](MONOREPO-ARCHITECTURE.md) | `apps/` layout, tool trees, Python/TypeScript integration model |
| [BUILD-AND-TEST.md](BUILD-AND-TEST.md) | Root `make build` / `make test`, health checks, integration env toggles |
| [CI-WORKFLOW.md](CI-WORKFLOW.md) | Unified `ci.yml` and scheduled security workflow |
| [compliance/SECRET-SCANNING.md](compliance/SECRET-SCANNING.md) | Six project roots and in-CI secret scanning |
| [compliance/FIXTURE-INVENTORY.md](compliance/FIXTURE-INVENTORY.md) | Performance, security, and compliance fixture trees |
| [compliance/SOC-INVENTORY.md](compliance/SOC-INVENTORY.md) | What SOC-related material exists in-repo (no attestation) |

Application-specific docs remain under `apps/python/`, `apps/typescript/`, and package READMEs.