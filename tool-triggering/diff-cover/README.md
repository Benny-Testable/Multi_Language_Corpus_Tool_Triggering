# diff-cover (TypeScript and Java)

One runner, `run_diff_cover.sh`, covers both languages:

- TypeScript: `coverage/lcov.info` from c8 -> `reports/diff-cover.json`
- Java: `java/target/site/jacoco/jacoco.xml` from `mvn -B verify` -> `reports/diff-cover-java.json`
