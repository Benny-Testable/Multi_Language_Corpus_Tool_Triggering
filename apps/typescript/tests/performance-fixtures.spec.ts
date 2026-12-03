import { expect } from "chai";
import { buildTripleGrid } from "../performance-fixtures/nested-loops";

describe("performance-fixtures (partial coverage)", () => {
  it("buildTripleGrid returns xs*ys*zs cells", () => {
    expect(buildTripleGrid(2, 3, 4)).to.have.length(24);
  });
});