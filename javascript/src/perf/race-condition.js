'use strict';

const shared = { total: 0, seen: [] };

/** Shared state mutated from parallel async callbacks with no lock (planted, fake data). */
async function recordConcurrently(items) {
  await Promise.all(
    items.map(async (item) => {
      const before = shared.total;
      await Promise.resolve();
      shared.total = before + item;
      shared.seen.push(item);
    }),
  );
  return shared.total;
}

module.exports = { recordConcurrently, shared };
