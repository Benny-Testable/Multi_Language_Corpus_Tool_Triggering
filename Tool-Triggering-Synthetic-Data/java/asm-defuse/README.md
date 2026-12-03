# asm-defuse

Runs our own def-use analyser built on ASM 9.8 (src/ in this folder).

    bash run.sh

Wired through the `asm-defuse` profile in `java/pom.xml`. The profile is inactive by default.
Maven command, from `java/`:

    mvn -B -Pasm-defuse clean process-classes

Output: `out/du-pairs.txt` and `out/asm-defuse.log`.
