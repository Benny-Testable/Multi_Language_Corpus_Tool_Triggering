# Threat model
| Asset | Threat | Mitigation |
|---|---|---|
| Pricing API token | Leak through logs or output | Only presence is checked; value never printed, logged or returned |
| Order input | Injection through order references | InputSanitizer trims, limits to 64 characters and strips unsafe characters |
| Dependencies | Known vulnerable libraries | grype / OWASP scans in CI, Dependabot monitoring |
| Build output | Tampering | SHA-256 checksums and a CycloneDX SBOM are produced in CI |
