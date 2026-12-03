# nullaway

Runs NullAway 0.12.3 on Error Prone 2.31.0, as a compiler plugin.

    bash run.sh

Wired through the `nullaway` profile in `java/pom.xml`. The profile is inactive by default.
Maven command, from `java/`:

    mvn -B -Pnullaway clean compile

Output: `out/nullaway.log` and `out/nullaway.log`.
