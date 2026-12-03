# spoon

Runs our SpoonDefUse driver (src/ in this folder) on Spoon 10.4.2, the line that runs on JDK 11 (11.x needs JDK 17+).

    bash run.sh

Wired through the `spoon` profile in `java/pom.xml`. The profile is inactive by default.
Maven command, from `java/`:

    mvn -B -Pspoon clean process-classes

Output: `out/def-use.txt` and `out/spoon.log`.
