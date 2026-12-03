/**
 * The running application: POST /orders -> gateway -> order-service -> pricing-service
 * -> Java pricing engine (JAVA_PRICING_URL, default http://localhost:8080).
 */
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";
import { submitRemote } from "./index";

const MAX_BODY_BYTES = 65536;

type Payload = Parameters<typeof submitRemote>[0];

function reply(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(body));
}

async function readPayload(request: IncomingMessage): Promise<Payload | undefined> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY_BYTES) {
      return undefined;
    }
    chunks.push(chunk as Buffer);
  }
  try {
    const payload = JSON.parse(Buffer.concat(chunks).toString("utf8")) as Payload;
    return Array.isArray(payload?.lines) && payload.lines.every(Boolean) ? payload : undefined;
  } catch {
    return undefined;
  }
}

async function postOrder(request: IncomingMessage, response: ServerResponse, pricingUrl?: string): Promise<void> {
  const payload = await readPayload(request);
  if (!payload) {
    reply(response, 400, { error: "body must be a JSON order with a lines array" });
    return;
  }
  const event = await submitRemote(payload, pricingUrl);
  reply(response, event.type === "order.rejected" ? 422 : 200, event);
}

export function createGateway(pricingUrl?: string): Server {
  return createServer((request, response) => {
    if (request.method === "GET" && request.url === "/health") {
      reply(response, 200, { status: "ok" });
    } else if (request.method === "POST" && request.url === "/orders") {
      postOrder(request, response, pricingUrl).catch((error: unknown) => {
        // Matched by name: the gateway does not import the domain package.
        const unavailable = error instanceof Error && error.name === "PricingUnavailableError";
        reply(response, unavailable ? 502 : 500, { error: unavailable ? error.message : "internal error" });
      });
    } else {
      reply(response, 404, { error: "not found" });
    }
  });
}

/* istanbul ignore next */
if (require.main === module) {
  const server = createGateway();
  server.listen(Number(process.env.GATEWAY_PORT ?? 3000), () => {
    process.stdout.write(`gateway listening on port ${(server.address() as AddressInfo).port}\n`);
  });
}
