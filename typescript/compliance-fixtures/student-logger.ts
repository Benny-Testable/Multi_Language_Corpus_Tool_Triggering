/** Planted FERPA/COPPA data: logs invented student PII. Not production code. */
const student = {
  name: "Test Student One",
  email: "student.one@example.com",
  phone: "555-0101",
  dob: "2012-04-09",
  student_id: "STU-0001",
  ssn: "000-12-3456",
};

export function logStudent(logger: { info(message: string): void }): void {
  logger.info(`Student ${student.email} born ${student.dob}`);
  console.log("student id", student.student_id);
  console.log("ssn", student.ssn);
}
