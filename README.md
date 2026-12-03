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

## Structure at a glance

```
.
├── README.md, dataset.json, .gitignore, .editorconfig, LICENSE, renovate.json
├── .github/
│   ├── dependabot.yml                          npm /javascript, pip /python, actions /
│   └── workflows/
│       ├── ci.yml                              job "python" and job "javascript"
│       └── javascript-scheduled-security.yml   weekly secret scan + npm audit
├── python/        pyproject.toml, requirements*, packages/, services/, tests/, infra/,
│                  Tool Triggering (Synthetic Data)/<tool>/
└── javascript/    package.json, package-lock.json, src/, tests/, infra/,
                   Tool Triggering (Synthetic Data)/<tool>/
```

## Design choices

- **No duplicated modules.** Python services use underscores (`order_service`); the JavaScript
  project has its own `src/`. Nothing appears twice at the same level.
- **One package manager per language.** JavaScript uses npm with a single `package-lock.json`;
  Python uses pip with `requirements*.txt`.
- **Tool folders stay beside the project they audit.** Each language's tool scripts and its
  consistency audit (`full_check.py`, `full_check.js`) resolve paths from their own folder, so
  they are separated from the other language and from each other.
- **The two projects are intentionally independent.** The repository exists to trigger each
  language's analysis tools in one checkout, not to be one running application.
