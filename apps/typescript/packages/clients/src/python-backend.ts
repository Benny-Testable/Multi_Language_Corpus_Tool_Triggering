import type { OrderEvent, OrderSubmitted } from "@orderkit/contracts";
import { readPythonServiceUrls } from "./config";
import { postJson } from "./http";
import { submittedToPythonOrder, toPythonChannel, toPythonTier } from "./mappers";

type PricedWire = { readonly order_id: string; readonly total: number; readonly errors?: string[] };

type OrderBatchResponse = {
  readonly service: string;
  readonly priced: PricedWire[];
  readonly failed: string[];
};

type QuoteResponse = {
  readonly service: string;
  readonly discount_rate: number;
};

type GatewayResponse = {
  readonly batch_id?: string;
  readonly results: PricedWire[];
};

export async function quoteDiscountRate(
  tier: string,
  units: number,
  amount: number,
  channel = "retail",
  region = "US",
): Promise<number> {
  const urls = readPythonServiceUrls();
  const body = await postJson<QuoteResponse>(urls.pricing + "/v1/quotes", {
    tier: toPythonTier(tier),
    units,
    channel: toPythonChannel(channel),
    region,
    amount,
  });
  return body.discount_rate;
}

export async function priceSubmitted(event: OrderSubmitted): Promise<OrderEvent> {
  const urls = readPythonServiceUrls();
  const order = submittedToPythonOrder(event);
  const batch = await postJson<OrderBatchResponse>(urls.order + "/v1/orders/price-batch", {
    orders: [order],
  });

  if (batch.failed.includes(event.orderId)) {
    return {
      type: "order.rejected",
      orderId: event.orderId,
      field: "order",
      reason: "Python order-service rejected this order",
    };
  }

  const priced = batch.priced.find((row) => row.order_id === event.orderId);
  if (!priced) {
    return {
      type: "order.rejected",
      orderId: event.orderId,
      field: "order",
      reason: "Python order-service returned no priced row",
    };
  }
  if (priced.errors && priced.errors.length > 0) {
    return {
      type: "order.rejected",
      orderId: event.orderId,
      field: "order",
      reason: priced.errors.join("; "),
    };
  }

  return {
    type: "order.priced",
    orderId: event.orderId,
    subtotal: priced.total,
    discount: 0,
    tax: 0,
    total: priced.total,
  };
}

export async function submitOrderBook(batchId: string, events: OrderSubmitted[]): Promise<GatewayResponse> {
  const urls = readPythonServiceUrls();
  return postJson<GatewayResponse>(urls.gateway + "/v1/order-books", {
    version: "1.0",
    batch_id: batchId,
    orders: events.map((event) => submittedToPythonOrder(event)),
  });
}