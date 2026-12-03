/**
 * pricing-service -- owns the rate rules.
 *
 * Deployable unit 3 of 3. It calls no other TypeScript service; priceViaJava
 * calls the Java pricing engine over REST.
 */
import type { ServiceDescriptor } from "@orderkit/contracts";
import { applyTax, effectiveRate, priceWithJava, round2 } from "@orderkit/domain";
import type { OrderRecord, PricedOrder } from "@orderkit/domain";

export const DESCRIPTOR: ServiceDescriptor = {
  name: "pricing-service",
  consumes: ["pricing.quote"],
  produces: ["pricing.rate"],
};

export function quoteRate(tier: string, units: number): number {
  return effectiveRate(tier as Parameters<typeof effectiveRate>[0], units);
}

export interface JavaQuote extends PricedOrder {
  readonly shipping: number;
  readonly riskScore: number;
  readonly requiresReview: boolean;
}

/** Discount, shipping and risk come from the Java engine; tax by channel stays here. */
export async function priceViaJava(order: OrderRecord, baseUrl?: string): Promise<JavaQuote> {
  const reply = await priceWithJava(order, baseUrl);
  const tax = applyTax((reply.subtotalCents - reply.discountCents) / 100, order.channel);
  return {
    id: reply.orderId,
    channel: order.channel,
    subtotal: reply.subtotalCents / 100,
    discount: reply.discountCents / 100,
    shipping: reply.shippingCents / 100,
    tax,
    total: round2(reply.totalCents / 100 + tax),
    riskScore: reply.riskScore,
    requiresReview: reply.requiresReview,
  };
}

/* istanbul ignore next */
if (require.main === module) {
  process.stdout.write(JSON.stringify({ gold500: quoteRate("gold", 500) }, null, 2) + "\n");
}
