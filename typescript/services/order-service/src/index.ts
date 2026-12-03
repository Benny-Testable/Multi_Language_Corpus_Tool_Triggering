/**
 * order-service -- validation and orchestration.
 *
 * Deployable unit 2 of 3. Consumes order.submitted, calls pricing-service for
 * the price, and produces order.priced or order.rejected.
 */
import type { OrderEvent, OrderSubmitted, ServiceDescriptor } from "@orderkit/contracts";
import { OrderService } from "@orderkit/domain";
import { OrderValidationError, validateOrder, type OrderRecord } from "@orderkit/domain";
import { priceViaJava, quoteRate } from "@orderkit/pricing-service";

export const DESCRIPTOR: ServiceDescriptor = {
  name: "order-service",
  consumes: ["order.submitted"],
  produces: ["order.priced", "order.rejected"],
};

const service = new OrderService();

function toRecord(event: OrderSubmitted): OrderRecord {
  return {
    id: event.orderId,
    channel: event.channel as OrderRecord["channel"],
    tier: event.tier as OrderRecord["tier"],
    lines: event.lines,
    placedAt: new Date(0).toISOString(),
  };
}

function rejection(event: OrderSubmitted, error: unknown): OrderEvent {
  if (error instanceof OrderValidationError) {
    return { type: "order.rejected", orderId: event.orderId, field: error.field, reason: error.message };
  }
  throw error;
}

export function handleSubmitted(event: OrderSubmitted): OrderEvent {
  const record = toRecord(event);
  try {
    // order-service -> pricing-service
    const units = event.lines.reduce((n, l) => n + l.quantity, 0);
    void quoteRate(record.tier, units);

    const priced = service.price(record);
    return {
      type: "order.priced",
      orderId: priced.id,
      subtotal: priced.subtotal,
      discount: priced.discount,
      tax: priced.tax,
      total: priced.total,
    };
  } catch (error) {
    return rejection(event, error);
  }
}

/** The same flow, priced by the Java engine through pricing-service. */
export async function handleSubmittedRemote(event: OrderSubmitted, pricingUrl?: string): Promise<OrderEvent> {
  try {
    const record = toRecord(event);
    validateOrder(record);
    const quote = await priceViaJava(record, pricingUrl);
    return {
      type: "order.priced",
      orderId: quote.id,
      subtotal: quote.subtotal,
      discount: quote.discount,
      tax: quote.tax,
      total: quote.total,
      shipping: quote.shipping,
      riskScore: quote.riskScore,
      requiresReview: quote.requiresReview,
    };
  } catch (error) {
    return rejection(event, error);
  }
}
