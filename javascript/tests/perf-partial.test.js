'use strict';

const assert = require('assert');
const { countMatchingTriples } = require('../src/perf/nested-loops');
const { shippingCost } = require('../src/perf/complex-pricing');

// Covers part of src/perf only: nested-loops and complex-pricing. The other perf modules
// are deliberately left uncovered so coverage on perf/ is partial.
describe('perf (partial coverage)', function () {
  it('counts matching triples', function () {
    assert.strictEqual(countMatchingTriples(3, 3, 3, 2), 14);
  });

  it('prices a light local parcel', function () {
    assert.strictEqual(shippingCost(1, 'local', false, false, false, false, '', 0), 5);
  });

  it('gives members with FREESHIP a zero cost', function () {
    assert.strictEqual(shippingCost(12, 'national', true, true, true, true, 'FREESHIP', 900), 0);
  });
});
