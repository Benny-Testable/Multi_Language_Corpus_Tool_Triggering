'use strict';

// Log statements that print fake student PII. Fabricated data; for compliance scanners.
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, 'students.fake.csv');

function logEnrolment(record) {
  console.log(`Enrolled student ${record.first_name} ${record.last_name}, SSN ${record.ssn}`);
  console.warn(`Contact ${record.email} at ${record.phone}, born ${record.date_of_birth}`);
}

function printRoster() {
  const [header, ...rows] = fs.readFileSync(DATA, 'utf8').trim().split('\n');
  const columns = header.split(',');
  rows.forEach((row) => {
    const values = row.split(',');
    const record = Object.fromEntries(columns.map((c, i) => [c, values[i]]));
    console.log('student: ' + record.first_name + ' ' + record.last_name + ' ssn=' + record.ssn);
    console.debug(`home address for ${record.student_id}: ${record.home_address}`);
  });
}

module.exports = { logEnrolment, printRoster };
