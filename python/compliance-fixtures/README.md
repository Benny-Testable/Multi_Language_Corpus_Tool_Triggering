# compliance-fixtures (fake data)

Every person, number and address here is fabricated: reserved `example.invalid` e-mail
addresses, 555-01xx telephone numbers, and 900-xx-xxxx numbers (a range never issued as a
Social Security number). Nothing relates to a real person.

| File | What it plants |
|---|---|
| `students.fake.csv` | fake student records: name, date of birth, SSN-style number, e-mail, phone, address, guardian |
| `logging_pii.py` / `loggingPii.js` | log statements that print the PII above (names, SSN-style numbers, e-mail, date of birth) |

Expected: privacy and compliance checks should flag the student PII data and each log
statement that writes PII to a log or the console.
