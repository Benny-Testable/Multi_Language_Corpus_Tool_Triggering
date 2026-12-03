# Multi-language corpus: tool triggering (synthetic data)

Java 11 and Python 3.12 white-box tool-evaluation fixtures in one repository.

| Language | Build | Architecture | Source | Tool folders |
|---|---|---|---|---|
| Java 11 | Maven, thin JAR | Monolith | [`java/`](java/) | `Tool Triggering (Synthetic Data)/java/` (19) |
| Python 3.12.11 | setuptools, pip | Microservices | [`python/`](python/) | `Tool Triggering (Synthetic Data)/python/` (29) |

Branch: `PY_V312_JV11` (Python 3.12, Java 11).

## Layout

```
.github/workflows/ci.yml            Python lint, Python and Java jobs
java/                               pom.xml, src/
python/                             pyproject.toml, requirements, packages/, services/, tests/, perf/
infra/                              Terraform, CloudFormation and Kubernetes fixtures
Tool Triggering (Synthetic Data)/   java/<tool>/ and python/<tool>/
```

## Build and test

Run each language from its own folder.

```
cd java   && mvn -B clean package
cd python && python -m pip install -r requirements-runtime.txt -r requirements-dev.txt && python -m pip install -e . && python -m pytest -q
```

## Run tools

```
cd python && python "../Tool Triggering (Synthetic Data)/python/tool_integration.py" --run
cd java   && bash "../Tool Triggering (Synthetic Data)/java/pmd/run.sh"
```

## Details

- [Java notes](java/README.md) and [`java/dataset.json`](java/dataset.json)
- [Python notes](python/README.md) and [`python/dataset.json`](python/dataset.json)
- [`dataset.json`](dataset.json): index only. Each language's own `dataset.json` is its answer key.

The dependency pins that look old are planted vulnerabilities. Do not upgrade them.

## Origin

Merged with history from `Benny-Testable/Java_Corpus_Tool_Triggering`
(`JV_V11_MAVEN_THINJAR_MONO`) and `Benny-Testable/python-corpus-testing-`
(`PY_V312_SETUPTOOLS_PIP_MICRO_130_METRICS`).
