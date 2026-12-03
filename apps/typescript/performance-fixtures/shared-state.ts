/** Shared mutable state mutated from parallel async work (race-risk pattern). */
const bucket = { total: 0 };

export async function raceBump(values: readonly number[]): Promise<number> {
  await Promise.all(
    values.map(async (v) => {
      await Promise.resolve();
      const current = bucket.total;
      bucket.total = current + v;
    }),
  );
  return bucket.total;
}