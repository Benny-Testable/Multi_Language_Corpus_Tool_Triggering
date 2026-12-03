/**
 * pricing-service -- HTTP integration layer to the Python pricing microservice.
 *
 * Deployable unit 3 of 3. TypeScript no longer implements rate rules locally;
 * it forwards pricing.quote to Python `pricing_service.quote` over REST.
 */
import type { ServiceDescriptor } from "@orderkit/contracts";
import { quoteDiscountRate } from "@orderkit/clients";

export const DESCRIPTOR: ServiceDescriptor = {
  name: "pricing-service",
  consumes: ["pricing.quote"],
  produces: ["pricing.rate"],
};

/** pricing-service -> Python pricing_service (HTTP POST /v1/quotes). */
export async function quoteRate(tier: string, units: number, amount = 100): Promise<number> {
  return quoteDiscountRate(tier, units, amount);
}

/* istanbul ignore next */
if (require.main === module) {
  quoteRate("gold", 500)
    .then((gold500) => {
      process.stdout.write(JSON.stringify({ gold500 }, null, 2) + "\n");
    })
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      process.stderr.write(message + "\n");
      process.exitCode = 1;
    });
}