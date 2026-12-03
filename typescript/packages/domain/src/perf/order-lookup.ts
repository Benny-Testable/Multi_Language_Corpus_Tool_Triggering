/** Planted performance data: one remote call per id (N+1). Not production code. */
import * as path from "node:path";

export async function loadOrdersOneByOne(ids: readonly string[], baseUrl: string): Promise<number[]> {
  const statuses: number[] = [];
  for (const id of ids) {
    const response = await fetch(`${baseUrl}/orders/${encodeURIComponent(id)}`);
    statuses.push(response.status);
  }
  return statuses;
}
