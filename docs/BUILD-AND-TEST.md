# Build and test (root entry points)

Root automation lives in the `Makefile` and `scripts/` directory. Use **Git Bash**, **WSL**, or Linux/macOS so `bash scripts/*.sh` runs as intended.

## `make build`

Delegates to `scripts/build.sh`, which:

1. Creates or reuses `apps/python/.venv` and installs runtime + dev requirements plus editable `apps/python`.
2. Runs `bun install --frozen-lockfile` under `apps/typescript`.
3. Emits TypeScript (`tsc`) for workspace packages that define a build step.

Run from the repository root:

```bash
make build
```

## `make test`

Delegates to `scripts/test.sh`, which:

1. Ensures build prerequisites (calls `build.sh` if venv or `node_modules` is missing).
2. Starts `apps/python/services/run_python_services.py` in the background.
3. Waits for HTTP health on all three adapters (up to ~30s each):
   - Gateway: `http://127.0.0.1:18080/health`
   - Order: `http://127.0.0.1:18081/health`
   - Pricing: `http://127.0.0.1:18082/health`
4. Runs `pytest -q` from `apps/python/`.
5. Runs TypeScript tests via `Tool-Triggering-Synthetic-Data/typescript/mocha/run_mocha.sh` (includes TS→Python integration by default).

### Integration test toggles

| Variable | Effect |
|----------|--------|
| *(default)* | Live Python adapters + integration specs run |
| `ORDERLAB_SKIP_PYTHON_INTEGRATION=1` | Skips live TS→Python integration tests |
| `ORDERLAB_RUN_PYTHON_INTEGRATION=1` | Legacy opt-in; forces integration on when skip is also set |

Override adapter URLs with `ORDERLAB_PYTHON_GATEWAY_URL`, `ORDERLAB_PYTHON_ORDER_URL`, and `ORDERLAB_PYTHON_PRICING_URL` before `make test`.

## Per-app commands

For day-to-day work inside one language, see the root [`README.md`](../README.md) sections for `apps/python` and `apps/typescript`.

## CI parity

The unified workflow `.github/workflows/ci.yml` runs `make build` and `make test` on Ubuntu after gitleaks and toolchain setup, so local root commands match CI expectations on `PY_V312_TS_V22`.