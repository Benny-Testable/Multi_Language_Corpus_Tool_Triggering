# Performance, security, and compliance fixtures

Senior review added **invented** corpus data for scanners and metrics tooling. None of these trees are production configuration.

## Performance fixtures

| Language | Path | Purpose |
|----------|------|---------|
| Python | `apps/python/performance-fixtures/` | Planted N+1, nested loops, alloc-in-loop, shared state, complexity, circular imports |
| TypeScript | `apps/typescript/performance-fixtures/` | Same categories for TS static perf rules |

Each folder includes a short `README.md`. Folder names include `performance` so platform rules can route perf-sensitive code.

## Security fixtures

| Location | Contents |
|----------|----------|
| `security-fixtures/` | Sample env/json with fake credentials for gitleaks / detect-secrets |
| `infra/security-fixtures/` | Deliberately unsafe IaC snippets for misconfiguration scanners |
| Root `.secrets.baseline` | Partial detect-secrets allowlist (not exhaustive) |
| `.gitleaks.toml` | Allowlist for **analysis** fixtures under `apps/*/packages/domain` |

Git history includes a **fake rotation token** file that was added and removed (`security-fixtures/git-history-rotation.sample.txt`) to exercise history scanners—see branch history on `PY_V312_TS_V22`.

## Compliance (FERPA-style samples)

| Language | Path | Contents |
|----------|------|----------|
| Python | `apps/python/compliance-fixtures/` | `students.sample.csv`, `ferpa_log_sample.py` |
| TypeScript | `apps/typescript/compliance-fixtures/` | `students.sample.json`, `ferpa-log-sample.ts` |

Values are synthetic student records for privacy/compliance tool evaluation only.

## Do not

- Copy fixture secrets into real config or `.env` files.
- Remove allowlist entries without understanding CI and local pre-commit impact.
- Treat these paths as evidence of SOC 2 certification (see `SOC-INVENTORY.md`).