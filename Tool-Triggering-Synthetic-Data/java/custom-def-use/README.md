# custom-def-use

Runs our own analyser (src/ in this folder): source AST joined with JaCoCo line coverage, a line-level approximation.

    bash run.sh

Wired through the `custom-def-use` profile in `java/pom.xml`. The profile is inactive by default.
Maven command, from `java/`:

    mvn -B clean verify && mvn -B -Pcustom-def-use clean process-classes

Output: `out/def-use.txt` and `out/custom-def-use.log`.
