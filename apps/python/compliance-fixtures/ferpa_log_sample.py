"""FERPA/COPPA-style logging fixture — synthetic students only."""

SAMPLE_ROW = {
    "full_name": "Ava Example",
    "email": "ava.example@fake-corpus.edu",
    "phone": "555-0100",
    "date_of_birth": "2011-04-02",
    "student_id": "STU-9001",
    "ssn_like": "000-12-3456",
}


def log_student_registration():
    """Intentionally logs PII-shaped fields for scanner evaluation."""
    print(
        "register student {name} email={email} phone={phone} dob={dob} id={sid} ssn={ssn}".format(
            name=SAMPLE_ROW["full_name"],
            email=SAMPLE_ROW["email"],
            phone=SAMPLE_ROW["phone"],
            dob=SAMPLE_ROW["date_of_birth"],
            sid=SAMPLE_ROW["student_id"],
            ssn=SAMPLE_ROW["ssn_like"],
        )
    )