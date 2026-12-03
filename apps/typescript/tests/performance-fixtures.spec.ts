import { expect } from "chai";
import { buildTripleGrid } from "../perf/nested-loops";

describe("perf fixtures (partial coverage)", () => {
  it("buildTripleGrid returns xs*ys*zs cells", () => {
    expect(buildTripleGrid(2, 3, 4)).to.have.length(24);
  });
});