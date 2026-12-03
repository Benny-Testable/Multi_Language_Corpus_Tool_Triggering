'use strict';

/** Allocation inside nested loops: a fresh large array on every inner iteration (planted). */
function buildLabelGrid(rows, columns) {
  const grid = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const cell = new Array(1024).fill(0);
      cell.push(r * c);
      grid.push(cell);
    }
  }
  return grid;
}

module.exports = { buildLabelGrid };
