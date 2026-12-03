'use strict';

/**
 * Client for the Python pricing gateway (python/services/gateway_service/server.py).
 *
 * This is the real JavaScript -> Python call path: the Node application prices garden-plot
 * rentals by sending an order book envelope (contract version 1.0, python/packages/contracts)
 * over HTTP. Uses only Node's built-in http module.
 */
const http = require('http');

const ORDER_BOOK_VERSION = '1.0';

function request(baseUrl, method, path, payload, timeoutMs) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const body = payload === undefined ? null : Buffer.from(JSON.stringify(payload), 'utf8');
    const req = http.request(
      url,
      {
        method,
        timeout: timeoutMs,
        headers: body
          ? { 'Content-Type': 'application/json', 'Content-Length': body.length }
          : {},
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          } catch {
            return reject(new Error(`pricing service returned non-JSON (HTTP ${res.statusCode})`));
          }
          return resolve({ status: res.statusCode, body: json });
        });
      },
    );
    req.on('timeout', () => req.destroy(new Error('pricing service timed out')));
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

/** A plot rental becomes one order: the plot is the SKU, the months are the quantity. */
function rentalToOrder(rental, defaults) {
  return {
    order_id: String(rental.id),
    channel: rental.channel || defaults.channel,
    region: rental.region || defaults.region,
    tier: rental.tier || defaults.tier,
    lines: [{ sku: String(rental.id), quantity: rental.months, unit_price: rental.pricePerMonth }],
  };
}

function toEnvelope(rentals, defaults, batchId) {
  return {
    version: ORDER_BOOK_VERSION,
    batch_id: batchId,
    orders: rentals.map((rental) => rentalToOrder(rental, defaults)),
  };
}

function createPricingClient(options) {
  const baseUrl = (options && options.baseUrl) || 'http://127.0.0.1:8081';
  const timeoutMs = (options && options.timeoutMs) || 5000;
  const defaults = Object.assign(
    { channel: 'retail', region: 'US', tier: 'standard' },
    options && options.defaults,
  );

  return {
    health: () => request(baseUrl, 'GET', '/health', undefined, timeoutMs).then((r) => r.body),

    quote: (fields) =>
      request(baseUrl, 'POST', '/quote', fields, timeoutMs).then((r) => {
        if (r.status !== 200) throw new Error(`quote rejected: ${r.body.error}`);
        return r.body;
      }),

    /** Prices a list of rentals via the Python gateway; returns { orderId: total }. */
    priceRentals: (rentals, batchId) =>
      request(baseUrl, 'POST', '/orders', toEnvelope(rentals, defaults, batchId || 'rentals'), timeoutMs)
        .then((r) => {
          if (r.status !== 200) {
            const detail = (r.body.results && r.body.results[0] && r.body.results[0].errors) || r.body.error;
            throw new Error(`orders rejected: ${JSON.stringify(detail)}`);
          }
          const totals = {};
          r.body.results.forEach((result) => {
            if (result.errors) throw new Error(`order ${result.order_id} failed: ${result.errors.join('; ')}`);
            totals[result.order_id] = result.total;
          });
          return totals;
        }),
  };
}

module.exports = { createPricingClient, toEnvelope, rentalToOrder, ORDER_BOOK_VERSION };
