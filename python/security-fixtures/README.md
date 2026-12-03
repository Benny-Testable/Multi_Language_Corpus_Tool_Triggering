# security-fixtures (fake data)

Every value in this folder is fabricated. None is a real secret, account or key. The folder
gives the secret scanners (gitleaks, detect-secrets, trufflehog) known targets:

| File | What it plants |
|---|---|
| `fake_credentials.py` | AWS documentation example key pair, a password, a fake JWT, a URL with a password |
| `settings.fake.env` | the same kinds of values in an env file |
| `fake_private_key.txt` | a fake private key block |
| `.secrets.baseline` (repository root) | the detect-secrets baseline for both languages, kept at the root because the platform reads it only there; it approves some of the above (`is_secret: false`) |
| `history/` | empty on purpose: a fake key was committed here and deleted in a later commit |

Expected: the baseline-approved entries are reported as audited, the others as findings, and
the deleted key appears only in git history.
