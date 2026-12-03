/** The TypeScript side of the REST contract, against a stand-in for the Java engine. */
import { expect } from "chai";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { loadSchema, priceWithJava, toPricingRequest, violation, type OrderRecord } from "../packages/domain/src";
import { createGateway } from "../services/gateway-service/src/server";

const ORDER: OrderRecord = {
  id: "ORD-1",
  channel: "retail",
  tier: "gold",
  lines: [{ sku: "SKU-A", quantity: 4, unitPrice: 25 }],
  placedAt: "2026-01-05T09:00:00.000Z",
};

const REPLY = {
  orderId: "ORD-1",
  subtotalCents: 10000,
  discountCents: 700,
  shippingCents: 0,
  totalCents: 9300,
  riskScore: 30,
  requiresReview: false,
};

async function listening(server: Server, run: (url: string) => Promise<void>): Promise<void> {
  await new Promise<void>((resolve) => server.listen(0, resolve));
  try {
    await run(`http://127.0.0.1:${(server.address() as AddressInfo).port}`);
  } finally {
    server.closeAllConnections();
    server.close();
  }
}

function javaStub(status: number, body: string): Server {
  return createServer((_request, response) => {
    response.writeHead(status, { "content-type": "application/json" });
    response.end(body);
  });
}

async function failureOf(promise: Promise<unknown>): Promise<Error> {
  try {
    await promise;
  } catch (error) {
    return error as Error;
  }
  throw new Error("expected a rejection");
}

async function post(url: string, body: string): Promise<{ status: number; json: Record<string, unknown> }> {
  const response = await fetch(`${url}/orders`, { method: "POST", body });
  return { status: response.status, json: (await response.json()) as Record<string, unknown> };
}

describe("java pricing contract", () => {
  it("builds a request that conforms to order.schema.json", () => {
    const request = toPricingRequest(ORDER);
    expect(violation(loadSchema("order"), request)).to.equal(undefined);
    expect(request.customerTier).to.equal("GOLD");
    expect(request.lines[0]?.unitPriceCents).to.equal(2500);
  });

  it("prices bronze as STANDARD, which the Java engine understands", () => {
    expect(toPricingRequest({ ...ORDER, tier: "bronze" }).customerTier).to.equal("STANDARD");
  });

  it("refuses an order the contract does not allow", () => {
    const lines = [{ sku: "SKU-A", quantity: 1.5, unitPrice: 25 }];
    expect(() => toPricingRequest({ ...ORDER, lines })).to.throw("quantity must be of type integer");
    expect(() => toPricingRequest({ ...ORDER, id: "bad id" })).to.throw("id must match");
    expect(() => toPricingRequest({ ...ORDER, lines: [] })).to.throw("needs at least 1");
  });

  it("names the broken rule for each keyword", () => {
    const schema = loadSchema("order");
    const valid = toPricingRequest(ORDER);
    expect(violation(schema, { ...valid, customerTier: "BRONZE" })?.message).to.contain("one of");
    expect(violation(schema, { ...valid, orderCount: -1 })?.message).to.contain("at least 0");
    expect(violation(schema, { ...valid, extra: 1 })?.field).to.equal("extra");
    expect(violation(schema, { id: "A-1", lines: valid.lines })?.field).to.equal("customerId");
    expect(violation(schema, [])?.message).to.equal("must be of type object");
  });

  it("returns a reply that conforms to pricing-response.schema.json", async () => {
    await listening(javaStub(200, JSON.stringify(REPLY)), async (url) => {
      expect(await priceWithJava(ORDER, url)).to.deep.equal(REPLY);
    });
  });

  it("rejects replies that are broken, failed or not JSON", async () => {
    const cases: [number, string, string][] = [
      [200, JSON.stringify({ ...REPLY, totalCents: "93" }), "breaks the contract: totalCents"],
      [500, "{}", "HTTP 500"],
      [200, "nope", "did not answer with JSON"],
    ];
    for (const [status, body, expected] of cases) {
      await listening(javaStub(status, body), async (url) => {
        expect((await failureOf(priceWithJava(ORDER, url))).message).to.contain(expected);
      });
    }
  });

  it("maps gateway outcomes to HTTP statuses", async () => {
    const payload = { id: "ORD-1", channel: "retail", tier: "gold", lines: ORDER.lines };
    await listening(javaStub(200, JSON.stringify(REPLY)), async (javaUrl) => {
      await listening(createGateway(javaUrl), async (url) => {
        const priced = await post(url, JSON.stringify(payload));
        expect(priced.status).to.equal(200);
        expect(priced.json).to.include({ type: "order.priced", tax: 7.67, total: 100.67 });
        const rejected = await post(url, JSON.stringify({ ...payload, lines: [] }));
        expect(rejected.status).to.equal(422);
        expect((await post(url, "{}")).status).to.equal(400);
        expect((await post(url, "x".repeat(70000))).status).to.equal(400);
        expect((await fetch(`${url}/health`)).status).to.equal(200);
        expect((await fetch(`${url}/missing`)).status).to.equal(404);
      });
    });
    await listening(createGateway("http://127.0.0.1:9"), async (url) => {
      expect((await post(url, JSON.stringify(payload))).status).to.equal(502);
    });
  });
});
