import java.util.logging.Logger;

/** Planted FERPA/COPPA data: logs invented student PII. Not compiled, not production code. */
public final class StudentLogger {

    private static final Logger LOGGER = Logger.getLogger(StudentLogger.class.getName());

    public void logStudent() {
        String email = "student.one@example.com";
        String dob = "2012-04-09";
        String ssn = "000-12-3456";
        LOGGER.info("Student " + email + " born " + dob);
        LOGGER.warning("ssn " + ssn);
    }
}
