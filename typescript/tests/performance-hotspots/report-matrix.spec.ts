import { expect } from "chai";
import { buildReportRows } from "../../packages/domain/src/performance/report-matrix";
import { classifyShipment } from "../../packages/domain/src/performance/shipping-classifier";

describe("performance hotspots (partly tested on purpose)", () => {
  it("builds one row per region, month and product", () => {
    expect(buildReportRows(["n", "s"], ["jan"], ["a", "b"])).to.have.length(4);
  });

  it("returns nothing without regions", () => {
    expect(buildReportRows([], ["jan"], ["a"])).to.deep.equal([]);
  });

  it("classifies a small local express parcel", () => {
    expect(classifyShipment(2, "local", true, false)).to.equal("small-same-day");
  });
});
