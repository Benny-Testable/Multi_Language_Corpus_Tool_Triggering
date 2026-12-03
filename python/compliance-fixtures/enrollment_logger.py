"""Deliberately logs student PII. Test data only; all records are fake."""
import json
import logging
import os

logger = logging.getLogger(__name__)


def log_students() -> int:
    path = os.path.join(os.path.dirname(__file__), "students.sample.json")
    with open(path) as handle:
        students = json.load(handle)
    for student in students:
        name = student["name"]
        email = student["email"]
        dob = student["date_of_birth"]
        ssn = student["ssn"]
        logger.info(f"Student {name} <{email}> born {dob}")
        logger.info(f"Student id {student['student_id']} phone {student['phone']} ssn {ssn}")
    return len(students)


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    log_students()
