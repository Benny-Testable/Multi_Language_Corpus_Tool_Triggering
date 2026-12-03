'use strict';

/** Three nested for statements (planted, fake data). */
function countMatchingTriples(warehouses, shelves, bins, wanted) {
  if (wanted <= 0) return 0;
  let matches = 0;
  for (let w = 0; w < warehouses; w++) {
    for (let s = 0; s < shelves; s++) {
      for (let b = 0; b < bins; b++) {
        if ((w + s + b) % wanted === 0) matches += 1;
      }
    }
  }
  return matches;
}

module.exports = { countMatchingTriples };
