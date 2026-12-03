import { expect } from "chai";
import { submittedToPythonOrder, toPythonChannel, toPythonTier } from "../packages/clients/src/mappers";
import type { OrderSubmitted } from "../packages/contracts/src";

describe("Python backend mappers", () => {
  it("maps partner channel and bronze tier for Python wire format", () => {
    expect(toPythonChannel("partner")).to.equal("marketplace");
    expect(toPythonTier("bronze")).to.equal("standard");
  });

  it("builds a Python order dict from OrderSubmitted", () => {
    const event: OrderSubmitted = {
      type: "order.submitted",
      orderId: "GW-1",
      channel: "retail",
      tier: "gold",
      lines: [{ sku: "SKU-A", quantity: 4, unitPrice: 25 }],
    };
    const row = submittedToPythonOrder(event, "EU");
    expect(row).to.deep.include({
      order_id: "GW-1",
      channel: "retail",
      region: "EU",
      tier: "gold",
    });
    expect(row.lines).to.deep.equal([
      { sku: "SKU-A", quantity: 4, unit_price: 25 },
    ]);
  });
});