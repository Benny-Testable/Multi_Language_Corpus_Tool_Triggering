'use strict';

const assert = require('assert');
const http = require('http');
const { createPricingClient, toEnvelope, ORDER_BOOK_VERSION } = require('../src/pricing-client');
const { createApp } = require('../src');

// Contract-level unit tests with an in-process stub of the Python gateway.
// The real JS -> Python round trip is exercised by ../../integration.
function startStub(handler) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : null;
        const { status, payload } = handler(req.method, req.url, body);
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(payload));
      });
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
  });
}

describe('pricing client', function () {
  it('builds an order book envelope in the shared contract shape', function () {
    const envelope = toEnvelope(
      [{ id: 'PLOT-9', months: 6, pricePerMonth: 30 }],
      { channel: 'retail', region: 'US', tier: 'silver' },
      'b1',
    );
    assert.strictEqual(envelope.version, ORDER_BOOK_VERSION);
    assert.strictEqual(envelope.orders[0].order_id, 'PLOT-9');
    assert.deepStrictEqual(envelope.orders[0].lines, [{ sku: 'PLOT-9', quantity: 6, unit_price: 30 }]);
  });

  it('prices rentals through the gateway and maps results by order id', async function () {
    const { server, url } = await startStub((method, path, body) => {
      assert.strictEqual(method, 'POST');
      assert.strictEqual(path, '/orders');
      return {
        status: 200,
        payload: { batch_id: body.batch_id, results: body.orders.map((o) => ({ order_id: o.order_id, total: 99.5 })) },
      };
    });
    try {
      const app = createApp({ pricing: { baseUrl: url } });
      const totals = await app.pricing.priceRentals([{ id: 'PLOT-1', months: 2, pricePerMonth: 10 }]);
      assert.deepStrictEqual(totals, { 'PLOT-1': 99.5 });
    } finally {
      server.close();
    }
  });

  it('surfaces a rejected order as an error', async function () {
    const { server, url } = await startStub(() => ({
      status: 422,
      payload: { results: [{ order_id: 'X', errors: ['envelope carries no orders'] }] },
    }));
    try {
      const client = createPricingClient({ baseUrl: url });
      await assert.rejects(client.priceRentals([]), /orders rejected/);
    } finally {
      server.close();
    }
  });

  it('fails clearly when the gateway is unreachable', async function () {
    const client = createPricingClient({ baseUrl: 'http://127.0.0.1:1', timeoutMs: 500 });
    await assert.rejects(client.health());
  });
});
