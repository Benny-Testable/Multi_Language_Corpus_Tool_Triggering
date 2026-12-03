# Python + JavaScript combined tool-triggering repository

One project with two language code folders. The synthetic tool-triggering data lives in a single
folder, and infrastructure, CI and the common repository files are shared at the root.

| Code folder | Language | Manifest | Origin |
|---|---|---|---|
| `python/` | Python 3.12 (setuptools, pip, microservices) | `python/pyproject.toml` | `python-corpus-testing-` branch `PY_V312_SETUPTOOLS_PIP_MICRO_130_METRICS` |
| `javascript/` | JavaScript, Node 20 (Vite, npm) | `javascript/package.json` | `jscrossfix` branch `JS_V20_VITE_NPM_MONO-METRICS` |

## Structure at a glance

```
.
├── README.md, dataset.json, .gitignore, .editorconfig, LICENSE, renovate.json
├── .checkov.yaml, .checkov/, .pre-commit-config.yaml
├── .github/
│   ├── dependabot.yml                          npm /javascript, pip /python, actions /
│   └── workflows/
│       ├── ci.yml                              job "python" and job "javascript"
│       └── javascript-scheduled-security.yml   weekly secret scan + npm audit
├── infra/                                      one shared infra folder (python/, javascript/)
├── Tool Triggering (Synthetic Data)/           one synthetic-data folder
│   ├── python/<tool>/  dataset.json  full_check.py  tool_integration.py
│   └── javascript/<tool>/  dataset.json  full_check.js  tool_integration.js
├── python/        pyproject.toml, requirements*, packages/, services/, tests/
└── javascript/    package.json, package-lock.json, src/, tests/, scripts/
```

## Design choices

- **One project, one synthetic folder.** All tool scripts sit under `Tool Triggering (Synthetic Data)/`,
  split by language. Each language's scripts resolve the matching code folder (`python/` or
  `javascript/`) as their project root.
- **Common files live once, at the root.** README, `dataset.json` (index), `.gitignore`,
  `.editorconfig`, licence, renovate, checkov and pre-commit config, `infra/`, and one `ci.yml`.
- **Per-language dataset.** Each language's metric data map is `Tool Triggering (Synthetic Data)/<lang>/dataset.json`.
- **Clean root detection.** Exactly one folder per language holds the manifest, no `tsconfig.json`
  anywhere, no vendored libraries and no minified files.
- **One package manager per language.** npm with a single `package-lock.json`; pip with `requirements*.txt`.
- Each code folder keeps its own README with the metric test data map for that language.
