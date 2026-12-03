import type { OrderSubmitted } from "@orderkit/contracts";

/** Map TypeScript corpus channel names onto Python wire channels. */
export function toPythonChannel(channel: string): string {
  if (channel === "partner") {
    return "marketplace";
  }
  return channel;
}

/** Map TypeScript tier labels onto Python tier labels. */
export function toPythonTier(tier: string): string {
  if (tier === "bronze") {
    return "standard";
  }
  return tier;
}

export function submittedToPythonOrder(event: OrderSubmitted, region = "US"): Record<string, unknown> {
  return {
    order_id: event.orderId,
    channel: toPythonChannel(event.channel),
    region,
    tier: toPythonTier(event.tier),
    lines: event.lines.map((line) => ({
      sku: line.sku,
      quantity: line.quantity,
      unit_price: line.unitPrice,
    })),
  };
}