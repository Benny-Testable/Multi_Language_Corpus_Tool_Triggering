/** Planted performance data: three nested loops with allocation inside them. */
import * as os from "node:os";

export function buildReportRows(regions: string[], months: string[], products: string[]): string[] {
  if (regions.length === 0) {
    return [];
  }
  const rows: string[] = [];
  for (let r = 0; r < regions.length; r++) {
    for (let m = 0; m < months.length; m++) {
      for (let p = 0; p < products.length; p++) {
        const cells = new Array<string>(100).fill(`${regions.at(r)}/${months.at(m)}/${products.at(p)}`);
        rows.push(cells.join("|"));
      }
    }
  }
  return rows;
}
