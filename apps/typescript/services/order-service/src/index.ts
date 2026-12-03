/**
 * order-service -- orchestration layer over the Python order microservice.
 *
 * Deployable unit 2 of 3. Consumes order.submitted, calls pricing-service for
 * the rate, and produces order.priced or order.rejected via Python HTTP APIs.
 */
import type { OrderEvent, OrderSubmitted, ServiceDescriptor } from "@orderkit/contracts";
import { priceSubmitted } from "@orderkit/clients";
import { quoteRate } from "@orderkit/pricing-service";

export const DESCRIPTOR: ServiceDescriptor = {
  name: "order-service",
  consumes: ["order.submitted"],
  produces: ["order.priced", "order.rejected"],
};

/** order-service -> pricing-service -> Python pricing; then Python order batch API. */
export async function handleSubmitted(event: OrderSubmitted): Promise<OrderEvent> {
  const units = event.lines.reduce((n, line) => n + line.quantity, 0);
  await quoteRate(event.tier, units);
  return priceSubmitted(event);
}