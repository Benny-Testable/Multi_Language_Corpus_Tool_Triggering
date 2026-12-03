'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const util = require('util');

/** Unused requires (planted, fake data). */
function double(value) {
  return value * 2;
}

module.exports = { double };
