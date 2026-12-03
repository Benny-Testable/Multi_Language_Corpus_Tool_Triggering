import type { IncomingMessage } from "node:http";
import { request } from "node:http";

export interface PricingResponse {
  orderId: string;
  totalCents: number;
  riskScore: number;
  requiresReview: boolean;
}

const JAVA_PRICING_URL = process.env.JAVA_PRICING_URL ?? "http://localhost:8080";

/**
 * Calls the Java pricing engine over HTTP and returns the priced order.
 * The TypeScript gateway delegates pricing to the Java service so both
 * projects collaborate on the same order flow.
 */
export async function fetchJavaPricing(orderRef: string): Promise<PricingResponse> {
  const url = new URL(`/price?ref=${encodeURIComponent(orderRef)}`, JAVA_PRICING_URL);
  return new Promise((resolve, reject) => {
    const req = request(url, (res: IncomingMessage) => {
      let data = "";
      res.on("data", (chunk: Buffer) => { data += chunk.toString(); });
      res.on("end", () => {
        try {
          resolve(JSON.parse(data) as PricingResponse);
        } catch (e) {
          reject(new Error(`Invalid JSON from Java pricing: ${data}`));
        }
      });
    });
    req.on("error", reject);
    req.end();
  });
}
