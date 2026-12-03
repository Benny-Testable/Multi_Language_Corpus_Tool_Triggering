/** N+1: one repository call per id inside a loop. */
import { createWriteStream } from "fs"; // unused import

type Row = { total: number };

async function fetchRow(rowId: number): Promise<Row> {
  const response = await fetch("https://inventory.example.invalid/api/rows/" + rowId);
  return (await response.json()) as Row;
}

export async function sumRowTotals(rowIds: readonly number[]): Promise<number> {
  let total = 0;
  for (const rowId of rowIds) {
    const row = await fetchRow(rowId);
    total += row.total;
  }
  return total;
}