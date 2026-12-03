# compliance-fixtures

Fake student data for FERPA/COPPA scanner testing. No real people: names are placeholders, emails use the reserved
`.invalid` domain, and SSN-like values are in the unissued `000-` range.

- `students.sample.json`: 3 fake student records.
- `pii_logging.py`: log statements that deliberately print PII.
