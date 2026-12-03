'use strict';

const assert = require('assert');
const { sanitizeText } = require('../src/sanitize');

describe('regressions: sanitize', function () {
  it('leaves no trailing space after truncating to 240 characters', function () {
    const out = sanitizeText('a'.repeat(239) + ' b');
    assert.strictEqual(out, 'a'.repeat(239));
  });
});
