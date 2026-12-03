'use strict';

/**
 * Circular dependency, half two: reporting requires ledger, ledger requires reporting.
 * The require sits inside the function so the cycle loads in either order.
 */
function summarise() {
  const ledger = require('./ledger');
  return { count: ledger.entries.length, total: ledger.entries.reduce((sum, e) => sum + e.amount, 0) };
}

module.exports = { summarise };
