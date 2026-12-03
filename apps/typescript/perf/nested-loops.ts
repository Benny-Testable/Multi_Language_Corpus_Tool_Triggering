/** Triple nested classic for-loops (churn: grid helper). */
export function buildTripleGrid(xs: number, ys: number, zs: number): number[] {
  const cells: number[] = [];
  let x: number;
  let y: number;
  let z: number;
  for (x = 0; x < xs; x++) {
    for (y = 0; y < ys; y++) {
      for (z = 0; z < zs; z++) {
        cells.push(x * 100 + y * 10 + z);
      }
    }
  }
  return cells;
}