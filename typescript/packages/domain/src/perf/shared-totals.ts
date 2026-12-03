/** Planted performance data: shared state changed from parallel async callbacks without a lock. */
export const totals = { count: 0, sum: 0 };
const seen: number[] = [];

export async function addAll(values: readonly number[]): Promise<number> {
  await Promise.all(
    values.map(async (value) => {
      const before = totals.sum;
      await Promise.resolve();
      totals.sum = before + value;
      seen.push(value);
    }),
  );
  return totals.sum;
}
