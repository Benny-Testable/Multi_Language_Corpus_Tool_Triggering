# Python + C# combined tool-triggering repository

One repository, two independent projects. Each language lives in its own folder with its own
manifest, build files, tests, README and its own `Tool Triggering (Synthetic Data)` folder, so the
platform finds each language's project root without ambiguity.

| Folder | Language | Manifest | Origin |
|---|---|---|---|
| `python/` | Python 3.12 (setuptools, pip, microservices) | `python/pyproject.toml` | `python-corpus-testing-` branch `PY_V312_SETUPTOOLS_PIP_MICRO_130_METRICS` |
| `csharp/` | C# on .NET 8 (SDK MSBuild, Central Package Management, microservices) | `csharp/OrderKit.sln` | `pure-csharp` branch `CS_VNET8_SDKMSBUILD_CPM_MICRO_130_METRICS` |

## Structure at a glance

```
.
├── README.md, dataset.json, .gitignore, .editorconfig, LICENSE
├── .github/
│   ├── dependabot.yml                          nuget /csharp, pip /python, actions /
│   └── workflows/ci.yml                        job "python" and job "csharp"
├── python/    pyproject.toml, requirements*, packages/, services/, tests/, infra/,
│              Tool Triggering (Synthetic Data)/<tool>/, dataset.json
└── csharp/    OrderKit.sln, Directory.*.props, global.json, src/, tests/, infra/, .testable/,
               Tool Triggering (Synthetic Data)/<tool>/, dataset.json
```

## Layout rules this repository follows

- Exactly one language folder per language at the top level; the root has no language manifest.
- No vendored libraries and no minified files, so scanners cannot produce huge outputs from them.
- Workflows and dependency monitoring live at the root (`.github/`) and point into each folder.
- The C# tool runner is not vendored: CI checks it out separately and runs it with `REPO_ROOT=csharp`.

## Which `dataset.json` is which

| File | Role |
|---|---|
| `dataset.json` (root) | Index only: lists the two projects and points to the files below. No test data. |
| `python/dataset.json` | The Python data map: branch variables and expected tool results. |
| `csharp/dataset.json` | The C# data map. Read by ToolRunner through `REPO_ROOT=csharp`. |

The platform's analysis does not read any of them.

## Known limits

- The two projects do not call each other; this is two independent projects side by side, not an
  integrated application.
- The `Tool Triggering (Synthetic Data)` folder name keeps its spaces and parentheses because the
  audit scripts and ToolRunner reference it by that exact name.
