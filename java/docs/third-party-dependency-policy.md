# Third-party dependency policy
- Only dependencies from Maven Central, pinned to an exact version in pom.xml.
- Every new or upgraded dependency is checked with grype and OWASP Dependency-Check before merge.
- Dependabot monitors the Maven ecosystem weekly.
- A dependency with a known high or critical vulnerability is upgraded or removed within 30 days.
