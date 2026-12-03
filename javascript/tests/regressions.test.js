'use strict';

const assert = require('assert');
const { sanitizeText } = require('../src/sanitize');

describe('regressions: sanitize', function () {
  it('leaves no trailing space after truncating to 240 characters', function () {
    const out = sanitizeText('a'.repeat(239) + ' b');
    assert.strictEqual(out, 'a'.repeat(239));
  });
});

const { FixedClock } = require('../src/clock');

describe('regressions: clock', function () {
  it('rejects an invalid date', function () {
    assert.throws(() => new FixedClock(new Date('nope')), TypeError);
    assert.throws(() => new FixedClock('2026-03-15'), TypeError);
  });
});

const { ok, mapResult } = require('../src/result');

describe('regressions: result', function () {
  it('throws a clear error when the mapper is not a function', function () {
    assert.throws(() => mapResult(ok(1), null), /requires a function/);
  });
});

const { toProductId } = require('../src/ids');

describe('regressions: ids', function () {
  it('rejects sequences beyond the safe integer range', function () {
    assert.throws(() => toProductId(2 ** 60), TypeError);
    assert.strictEqual(toProductId(7), 'GM-0007');
  });
});
