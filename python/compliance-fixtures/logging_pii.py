"""Log statements that print fake student PII. Fabricated data; for compliance scanners."""
import csv
import logging
import os

logger = logging.getLogger("compliance-fixtures")
DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "students.fake.csv")


def log_enrolment(record):
    logger.info("Enrolled student %s %s, SSN %s", record["first_name"], record["last_name"], record["ssn"])
    logger.warning("Contact %s at %s, born %s", record["email"], record["phone"], record["date_of_birth"])


def print_roster():
    with open(DATA, newline="", encoding="utf-8") as handle:
        for record in csv.DictReader(handle):
            print("student: " + record["first_name"] + " " + record["last_name"] + " ssn=" + record["ssn"])
            logger.debug("home address for %s: %s", record["student_id"], record["home_address"])
