# ASM-DefUse — bytecode def-use chains

The third option named in the sheet's Data Flow prose. Builds def-use chains from
bytecode via the ASM analysis library, so its Java-version ceiling is whatever ASM
version it links.

    java -cp "../Tool-Triggering-Synthetic-Data/java/asm-defuse/asm-defuse.jar":<classes> br.usp.each.saeg.asm.defuse.Main <class-dir>

Not published to Maven Central under a stable coordinate; the runner exits 4
(not-installed) until a jar is placed here. Documented rather than silently omitted.

## Folder contents

Only `README.md`, `run.sh` and `trigger.yaml`. There is no source code here, so nothing
needs to be added to `java/pom.xml`. This tool does not run on this branch (see above).
