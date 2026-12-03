# Testable Java corpus — JV_V11_MAVEN_THINJAR_MONO
#diummy
#dumm\y
Grid cell `MVN-THIN-M` of the 24-cell Java grid.

## Project type

Order pricing and risk domain. The domain layer is byte-identical across all 24 branches
in this family, so any difference in tool output is attributable to the branch variables
below and not to the code the tool was pointed at.

## Branches

This repository holds 432 orphan branches, one per grid cell across every Java version, build system and packaging combination in this corpus. `main` carries the title
only. See `dataset.json` for the machine-readable description of this branch.

## Branch variables

| Variable | Value |
|---|---|
| Java version | 11 |
| Host JDK | 11 |
| Build system | Maven |
| Packaging | Thin jar |
| Architecture | Monolith |

## Supported tools

19 tools are wired on this branch (one `../Tool Triggering (Synthetic Data)/java/<dir>/` folder
each). **13 of them run on JDK 11 (host JDK 11); 6 do not.**

That is the measurement, not a defect. A tool that cannot run exits **3**,
not 0 -- a skip that looks like a pass is the failure mode this corpus
exists to expose. Every `trigger.yaml` records the real, specific reason
when a tool can't run on this family.

### Running here

| Tool | Role | Block |
|---|---|---|
| `checkstyle` | primary | Lint / Rule Violations |
| `ck` | primary | Cyclomatic Complexity |
| `cpd` | primary | Code Duplication |
| `diff-cover` | primary | Coverage Delta |
| `git-churn` | primary | Code Churn |
| `grype` | alternative | Dependency Risk (SCA) |
| `jacoco` | primary | Statement / Branch / Path Coverage |
| `lizard` | alternative | Cyclomatic Complexity |
| `owasp-dependency-check` | primary | Dependency Risk (SCA) |
| `pit` | primary | Mutation Score |
| `pmd` | primary | Cognitive Complexity |
| `pydriller` | alternative | Code Churn |
| `spotbugs` | primary | Static Vulnerabilities (SAST) |

### Dark here

| Tool | Role | Block | Why |
|---|---|---|---|
| `asm-defuse` | primary | Data Flow Testing | no jar published under a stable coordinate - place one in ../Tool Triggering (Synthetic Data)/java/asm-defuse/ |
| `ba-dua` | primary | All Definition Coverage | ba-dua 0.8.0 links JaCoCo 0.8.1, which stops at Java 10 class files |
| `custom-def-use` | n/a (placeholder) | Data Flow Testing | not a tool - the sheet names no package, version or vendor |
| `nullaway` | primary | All Definition Coverage | runs as an Error Prone compiler plugin, not a standalone step |
| `sonar` | primary | Coverage Delta | needs a running SonarQube server; set SONAR_HOST_URL to enable |
| `spoon` | primary | Data Flow Testing | Spoon 11.5.1 requires JDK 17+; this family runs on JDK 11 |

## Build

```
mvn -B clean package
```

Main and test sources both compile at Java 11 (bytecode major version 55). The code
uses local `var`, private interface methods, `Set.of`, `Collectors.toUnmodifiableList`,
`Optional.isEmpty`, `String.strip`/`isBlank`/`repeat` and `Predicate.not`, so it fails to
compile under `--release 8` in sixteen places — the version differentiation is real, not
declared.

Produces: `dist/jv-025.jar or target/jv-025-1.0.0.jar`

## Run

```
java -jar <artifact> O-1234
```

## Test

```
mvn -B test
```

## Workspace projects

- `src/main/java/` (single module)


## Tool entry points

Each tool has `../Tool Triggering (Synthetic Data)/java/<tool>/trigger.yaml` and `../Tool Triggering (Synthetic Data)/java/<tool>/run.sh`. Runners follow the
exit-code contract: 0 ran, 1 failed, 3 skipped-cannot-run, 4 not-installed.

## Planted CVE pins

| Dependency | Version |
|---|---|
| `commons-collections:commons-collections` | 3.2.1 |
| `org.apache.commons:commons-text` | 1.9 |
| `com.fasterxml.jackson.core:jackson-databind` | 2.9.10.1 |
| `log4j:log4j` | 1.2.17 |
| `org.yaml:snakeyaml` | 1.30 |

Deliberately vulnerable versions, so the SCA metrics have known true positives. Do not
upgrade them.

<!-- dummy PR 2026-11-05 08:07:08 -->
<!-- dummy PR 2026-11-05 11:11:47 -->
<!-- dummy PR 2026-11-06 11:14:59 -->
<!-- dummy PR 2026-11-10 07:58:04 -->
<!-- dummy PR 2026-11-10 08:24:50 -->
<!-- dummy PR 2026-11-11 11:09:01 -->
<!-- dummy PR 2026-11-12 06:55:11 -->
<!-- dummy PR 2026-11-17 09:09:45 -->
<!-- dummy PR 2026-11-17 09:18:01 -->
<!-- dummy PR 2026-11-17 09:22:35 -->
<!-- dummy PR 2026-11-17 11:29:14 -->
<!-- dummy PR 2026-11-17 11:32:32 -->
<!-- dummy PR 2026-11-17 11:40:44 -->
<!-- dummy PR 2026-11-17 11:42:27 -->
<!-- dummy PR 2026-11-20 21:00:27 -->
