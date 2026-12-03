'use strict';

/**
 * Integration tests: the JavaScript (Node) application calling the real Python gateway.
 *
 * Starts `python/serve.py` as a child process on a free port, then drives it through the
 * JavaScript client in javascript/src. Nothing is stubbed.
 *
 *   node --test integration/            (or `make -C integration test-integration`)
 *
 * PYTHON selects the interpreter (default: python3, or python on Windows).
 */
const test = require('node:test');
const assert = require('node:assert');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const PYTHON = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const { createApp } = require(path.join(ROOT, 'javascript', 'src'));

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.on('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

function startGateway(port) {
  return new Promise((resolve, reject) => {
    const child = spawn(PYTHON, [path.join(ROOT, 'python', 'serve.py'), '--port', String(port)], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stderr = '';
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', reject);
    child.on('exit', (code) => reject(new Error(`gateway exited early (${code}): ${stderr}`)));
    child.stdout.on('data', (chunk) => {
      if (String(chunk).includes('LISTENING')) {
        child.removeAllListeners('exit');
        resolve(child);
      }
    });
  });
}

let gateway;
let app;

test.before(async () => {
  const port = await freePort();
  gateway = await startGateway(port);
  app = createApp({ pricing: { baseUrl: `http://127.0.0.1:${port}`, defaults: { tier: 'gold' } } });
});

test.after(() => {
  if (gateway) gateway.kill();
});

test('JS reaches the Python gateway and reads its health', async () => {
  const health = await app.pricing.health();
  assert.strictEqual(health.pricing.service, 'pricing-service');
  assert.strictEqual(health.gateway.service, 'gateway-service');
});

test('JS quote() is computed by the Python pricing rules', async () => {
  const quote = await app.pricing.quote({
    tier: 'gold', units: 40, channel: 'retail', region: 'US', amount: 100,
  });
  // gold tier 10% + volume bonus 2% for 25+ units, computed in Python
  assert.strictEqual(quote.discount_rate, 0.12);
  assert.strictEqual(quote.net, 88);
  assert.ok(quote.total >= quote.net);
});

test('JS prices plot rentals through the Python order pipeline', async () => {
  const totals = await app.pricing.priceRentals([
    { id: 'PLOT-1', months: 12, pricePerMonth: 25 },
    { id: 'PLOT-2', months: 3, pricePerMonth: 40 },
  ]);
  assert.deepStrictEqual(Object.keys(totals).sort(), ['PLOT-1', 'PLOT-2']);
  assert.ok(totals['PLOT-1'] > 0 && totals['PLOT-2'] > 0);
  assert.notStrictEqual(totals['PLOT-1'], totals['PLOT-2']);
});

test('the Python contract validator rejects a malformed order from JS', async () => {
  await assert.rejects(
    app.pricing.priceRentals([{ id: 'BAD', months: 0, pricePerMonth: 10 }]),
    /failed|rejected/,
  );
});

test('a quote with missing fields is refused by the Python service', async () => {
  await assert.rejects(app.pricing.quote({ tier: 'gold' }), /missing fields/);
});
