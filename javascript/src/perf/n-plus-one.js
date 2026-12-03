'use strict';

/** N+1: one remote call per item inside a loop (planted, fake data, never called). */
async function loadCustomerNames(customerIds) {
  const names = [];
  for (const id of customerIds) {
    const response = await fetch(`http://localhost:0/fake/customers/${id}`);
    names.push(await response.text());
  }
  return names;
}

module.exports = { loadCustomerNames };
