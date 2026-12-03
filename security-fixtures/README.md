# Security fixtures (root)

Sample configuration files with **invented** credentials for secret scanners (`gitleaks`, `detect-secrets`, trufflehog history).

Values use AWS documentation examples and test-only strings. **Never deploy or use as real configuration.**

See root `.secrets.baseline` for detect-secrets allowlisting of **some** (not all) fixture findings.
The baseline currently approves only the sample `DATABASE_PASSWORD` line in `config.sample.env`;
other lines (AWS example keys, Stripe test key, etc.) remain **unapproved** so `detect-secrets audit` still reports them.