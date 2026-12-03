# Python + JavaScript combined tool-triggering repository

One repository, two independent projects. Each language lives in its own folder with its own
manifest, build files, tests, README, licence and ignore files, so the platform finds each
language's project root without ambiguity.

| Folder | Language | Manifest | Origin |
|---|---|---|---|
| `python/` | Python 3.12 (setuptools, pip, microservices) | `python/pyproject.toml` | `python-corpus-testing-` branch `PY_V312_SETUPTOOLS_PIP_MICRO_130_METRICS` |
| `javascript/` | JavaScript, Node 20 (Vite, npm) | `javascript/package.json` | `jscrossfix` branch `JS_V20_VITE_NPM_MONO-METRICS` |

## Layout rules this repository follows

- Exactly one language folder per language at the top level; the root has no language manifest.
- No `tsconfig.json` anywhere (a folder with one counts as TypeScript, not JavaScript).
- No vendored libraries and no minified files, so scanners cannot produce huge outputs from them.
- Dependency monitoring and workflows live at the root (`.github/`) and point into each folder.

Each folder keeps its own README with the metric test data map for that language.
