"""FIXTURE: log statements that print PII (FERPA/COPPA scanners). Fake data only."""
import logging

logger = logging.getLogger("compliance-fixture")


def log_enrollment(student):
    logger.info(f"Student {student['email']} born {student['date_of_birth']}")
    logger.info("Enrolled %s phone %s", student["name"], student["phone"])
    logger.warning("SSN on file: " + student["ssn"])
    logger.debug("Record %s: %s", student["student_id"], student)
