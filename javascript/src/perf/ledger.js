'use strict';

/** Circular dependency, half one: ledger requires reporting, reporting requires ledger. */
const reporting = require('./reporting');

const entries = [];

function record(amount, note) {
  entries.push({ amount, note });
  return reporting.summarise();
}

module.exports = { record, entries };
