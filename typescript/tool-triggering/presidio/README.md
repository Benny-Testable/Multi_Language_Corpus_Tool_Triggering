# presidio

PII (Personally Identifiable Information) detection using Microsoft Presidio.

This tool is run by the platform's compliance analyzer internally. No `run.sh` is needed; the platform invokes presidio directly against the source tree. This folder holds test data and trigger metadata only.

## What it detects

- Email addresses, phone numbers, credit card numbers
- Names, addresses, SSNs
- Custom PII patterns defined in the platform
