/**
 * Live integration with Python HTTP adapters (apps/python/services/run_python_services.py).
 * Runs by default under `make test` / CI. Set ORDERLAB_SKIP_PYTHON_INTEGRATION=1 to skip.
 * Optional legacy opt-in: ORDERLAB_RUN_PYTHON_INTEGRATION=1 (still runs when set).
 */
import { expect } from "chai";
import { submit } from "../services/gateway-service/src";

const skip =
  process.env.ORDERLAB_SKIP_PYTHON_INTEGRATION === "1" &&
  process.env.ORDERLAB_RUN_PYTHON_INTEGRATION !== "1";

(skip ? describe.skip : describe)("TypeScript services -> Python HTTP", function () {
  this.timeout(15000);

  it("prices a gateway payload through Python", async () => {
    const event = await submit({
      id: "IT-1",
      channel: "retail",
      tier: "gold",
      lines: [{ sku: "SKU-A", quantity: 40, unitPrice: 10 }],
    });
    expect(event.type).to.equal("order.priced");
    if (event.type === "order.priced") {
      expect(event.orderId).to.equal("IT-1");
      expect(event.total).to.be.greaterThan(0);
    }
  });
});