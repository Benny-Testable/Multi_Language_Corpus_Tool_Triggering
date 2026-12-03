#!/usr/bin/env node
'use strict';

/**
 * CLI: price garden-plot rentals through the Python gateway.
 *
 *   node scripts/price-rentals.js --url http://127.0.0.1:8081 --tier gold
 *
 * Start the gateway first:  python ../python/serve.py --port 8081   (or `make serve` at the root)
 */
const { createApp } = require('../src');

const SAMPLE_RENTALS = [
  { id: 'PLOT-1', months: 12, pricePerMonth: 25.0 },
  { id: 'PLOT-2', months: 3, pricePerMonth: 40.0 },
];

function option(name, fallback) {
  const at = process.argv.indexOf(`--${name}`);
  return at > -1 ? process.argv[at + 1] : fallback;
}

async function main() {
  const app = createApp({
    pricing: { baseUrl: option('url', 'http://127.0.0.1:8081'), defaults: { tier: option('tier', 'standard') } },
  });
  const totals = await app.pricing.priceRentals(SAMPLE_RENTALS, 'cli');
  process.stdout.write(`${JSON.stringify(totals, null, 2)}\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
});
