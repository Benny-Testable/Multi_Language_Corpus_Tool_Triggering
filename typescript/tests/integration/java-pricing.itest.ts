/**
 * Integration: TypeScript -> REST -> the real Java engine. Both processes are started
 * the way they run in production. Build the jar first (`make build`).
 */
import { expect } from "chai";
import { spawn, type ChildProcess } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { priceWithJava, sampleOrders } from "../../packages/domain/src";

const TYPESCRIPT_ROOT = path.resolve(__dirname, "../..");
const JAR = path.resolve(TYPESCRIPT_ROOT, "../java/target/jv-025-1.0.0.jar");
const JAVA = process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, "bin", "java") : "java";

const running: ChildProcess[] = [];

/** Starts a server process and resolves with the URL of the port it prints. */
function start(command: string, args: string[], env: Record<string, string>): Promise<string> {
  const child = spawn(command, args, { cwd: TYPESCRIPT_ROOT, env: { ...process.env, ...env } });
  running.push(child);
  return new Promise((resolve, reject) => {
    let output = "";
    const read = (chunk: Buffer): void => {
      output += chunk.toString();
      const port = /listening on port (\d+)/.exec(output);
      if (port) {
        resolve(`http://127.0.0.1:${port[1]}`);
      }
    };
    child.stdout?.on("data", read);
    child.stderr?.on("data", read);
    child.on("error", reject);
    child.on("exit", (code) => reject(new Error(`${command} exited with ${code}: ${output}`)));
  });
}

async function submitTo(gateway: string, order: unknown): Promise<{ status: number; json: Record<string, unknown> }> {
  const response = await fetch(`${gateway}/orders`, { method: "POST", body: JSON.stringify(order) });
  return { status: response.status, json: (await response.json()) as Record<string, unknown> };
}

describe("TypeScript services -> Java pricing engine", () => {
  let java = "";
  let gateway = "";

  before(async () => {
    expect(fs.existsSync(JAR), `${JAR} is missing -- run make build`).to.equal(true);
    java = await start(JAVA, ["-cp", JAR, "com.pramora.testable.app.PricingEndpoint"], { PRICING_PORT: "0" });
    gateway = await start(
      process.execPath,
      ["-r", "ts-node/register", "services/gateway-service/src/server.ts"],
      { GATEWAY_PORT: "0", JAVA_PRICING_URL: java },
    );
  });

  after(() => {
    running.forEach((child) => child.kill());
  });

  it("prices an order posted to the gateway with the Java rules", async () => {
    const { status, json } = await submitTo(gateway, {
      id: "ORD-1",
      channel: "retail",
      tier: "gold",
      lines: [{ sku: "SKU-A", quantity: 4, unitPrice: 25 }],
    });
    expect(status).to.equal(200);
    // 7% is the Java gold rate; the in-process TypeScript rules would give 15%.
    expect(json).to.include({ subtotal: 100, discount: 7, shipping: 0, tax: 7.67, total: 100.67 });
  });

  it("carries Java's shipping and risk score back", async () => {
    const { json } = await submitTo(gateway, {
      id: "ORD-2",
      channel: "partner",
      tier: "standard",
      lines: [{ sku: "SKU-B", quantity: 1, unitPrice: 10 }],
    });
    expect(json).to.include({ shipping: 7.99, total: 17.99, riskScore: 30, requiresReview: false });
  });

  it("accepts every sample order and answers in the agreed schema", async () => {
    for (const order of sampleOrders()) {
      const reply = await priceWithJava(order, java);
      expect(reply.orderId).to.equal(order.id);
      expect(reply.totalCents).to.be.greaterThan(0);
    }
  });

  it("gets a 400 from Java for a body that skips the TypeScript check", async () => {
    const response = await fetch(`${java}/price`, { method: "POST", body: '{"id":"ORD-1"}' });
    expect(response.status).to.equal(400);
  });

  it("answers 422 for an invalid order without a priced result", async () => {
    const { status, json } = await submitTo(gateway, { id: "ORD-3", channel: "retail", tier: "gold", lines: [] });
    expect(status).to.equal(422);
    expect(json).to.include({ type: "order.rejected", field: "lines" });
  });
});
