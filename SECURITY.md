# Security policy

## Reporting a vulnerability
Report a suspected vulnerability privately to the repository owners through a GitHub security advisory
("Security" tab, "Report a vulnerability"). Do not open a public issue. Contact: the CODEOWNERS of this repository.

## Response timeline
- We acknowledge a report within 3 days.
- We give a first assessment within 7 days.
- A fix for a confirmed high or critical issue is released within 30 days.

## Secure defaults
The applications (TypeScript at the root, Java in `java/`) run with safe defaults: no network listeners, no command-line entry point, no console output,
and the pricing API token is only checked for presence, never read back or logged.
