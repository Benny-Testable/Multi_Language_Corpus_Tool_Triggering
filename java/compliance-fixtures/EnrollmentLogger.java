import java.util.logging.Logger;

/** Deliberately logs student PII. Test data only; all values are fake. */
public final class EnrollmentLogger {

    private static final Logger LOGGER = Logger.getLogger(EnrollmentLogger.class.getName());

    private EnrollmentLogger() {
    }

    public static void main(String[] args) {
        String name = "Testa Student";
        String email = "testa.student@example.com";
        String dob = "2014-03-09";
        String ssn = "000-12-3456";
        LOGGER.info("Student " + name + " <" + email + "> born " + dob);
        LOGGER.info("Student id S-90001 phone 202-555-0101 ssn " + ssn);
    }
}
