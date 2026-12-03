'use strict';

const { createService } = require('./service');
const { MemoryStore } = require('./store');
const { createPricingClient } = require('./pricing-client');

function createApp(options) {
  const store = new MemoryStore();
  const service = createService(store);
  return {
    product: 'GraniteMill',
    domain: 'Community garden plots',
    service,
    // Prices plot rentals by calling the Python gateway over HTTP.
    pricing: createPricingClient(options && options.pricing),
  };
}

module.exports = { createApp };
