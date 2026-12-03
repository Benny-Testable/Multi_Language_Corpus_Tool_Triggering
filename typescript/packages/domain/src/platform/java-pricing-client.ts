/**
 * REST client for the Java pricing engine (java/, PricingEndpoint).
 * Request and response are both checked against shared/schemas.
 */
import { OrderValidationError, type OrderRecord, type Tier } from "../models/order-record";
import { loadSchema, violation } from "./contract";

export interface PricingRequest {
  readonly id: string;
  readonly customerId: string;
  readonly customerTier: "STANDARD" | "SILVER" | "GOLD" | "PLATINUM";
  readonly lines: readonly { sku: string; quantity: number; unitPriceCents: number }[];
}

export interface PricingResponse {
  readonly orderId: string;
  readonly subtotalCents: number;
  readonly discountCents: number;
  readonly shippingCents: number;
  readonly totalCents: number;
  readonly riskScore: number;
  readonly requiresReview: boolean;
}

export class PricingUnavailableError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = "PricingUnavailableError";
    Object.setPrototypeOf(this, PricingUnavailableError.prototype);
  }
}

/** The Java engine has no bronze tier, so bronze is priced as STANDARD. */
const JAVA_TIERS: ReadonlyMap<Tier, PricingRequest["customerTier"]> = new Map([
  ["gold", "GOLD"],
  ["silver", "SILVER"],
  ["bronze", "STANDARD"],
  ["standard", "STANDARD"],
]);

const TIMEOUT_MS = 5000;

export function toPricingRequest(order: OrderRecord): PricingRequest {
  const request: PricingRequest = {
    id: order.id,
    customerId: `${order.channel}-customer`,
    customerTier: JAVA_TIERS.get(order.tier) ?? "STANDARD",
    lines: order.lines.map((line) => ({
      sku: line.sku,
      quantity: line.quantity,
      unitPriceCents: Math.round(line.unitPrice * 100),
    })),
  };
  const broken = violation(loadSchema("order"), request);
  if (broken) {
    throw new OrderValidationError(broken.field, `${broken.field} ${broken.message}`);
  }
  return request;
}

async function postJson(url: URL, body: unknown): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new PricingUnavailableError(`Java pricing engine is unreachable at ${url.origin}: ${String(error)}`);
  }
  if (!response.ok) {
    throw new PricingUnavailableError(`Java pricing engine answered HTTP ${response.status}`);
  }
  return response.json().catch(() => {
    throw new PricingUnavailableError("Java pricing engine did not answer with JSON");
  });
}

export async function priceWithJava(
  order: OrderRecord,
  baseUrl: string = process.env.JAVA_PRICING_URL ?? "http://localhost:8080",
): Promise<PricingResponse> {
  const reply = await postJson(new URL("/price", baseUrl), toPricingRequest(order));
  const broken = violation(loadSchema("pricing-response"), reply);
  if (broken) {
    throw new PricingUnavailableError(`Java pricing reply breaks the contract: ${broken.field} ${broken.message}`);
  }
  return reply as PricingResponse;
}
