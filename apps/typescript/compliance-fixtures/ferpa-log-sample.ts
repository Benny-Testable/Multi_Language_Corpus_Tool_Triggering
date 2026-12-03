/** FERPA/COPPA-style logging fixture — synthetic students only. */

export interface SampleStudent {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  studentId: string;
  ssnLike: string;
}

export const SAMPLE_STUDENT: SampleStudent = {
  fullName: "Ava Example",
  email: "ava.example@fake-corpus.edu",
  phone: "555-0100",
  dateOfBirth: "2011-04-02",
  studentId: "STU-9001",
  ssnLike: "000-12-3456",
};

export function logStudentRegistration(): void {
  console.log(
    `register student ${SAMPLE_STUDENT.fullName} email=${SAMPLE_STUDENT.email} phone=${SAMPLE_STUDENT.phone} dob=${SAMPLE_STUDENT.dateOfBirth} id=${SAMPLE_STUDENT.studentId} ssn=${SAMPLE_STUDENT.ssnLike}`,
  );
}