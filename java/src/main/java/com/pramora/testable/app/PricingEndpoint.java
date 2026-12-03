package com.pramora.testable.app;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.pramora.testable.analysis.RiskScorer;
import com.pramora.testable.model.Order;
import com.pramora.testable.service.DiscountPolicy;
import com.pramora.testable.service.PricingService;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;

/**
 * HTTP pricing endpoint called by the TypeScript pricing-service.
 *
 * <p>Start: {@code java -cp target/jv-025-1.0.0.jar com.pramora.testable.app.PricingEndpoint}
 * <br>{@code POST /price} takes {@code shared/schemas/order.schema.json} and returns
 * {@code shared/schemas/pricing-response.schema.json}. The port is {@code PRICING_PORT} (default 8080).</p>
 */
public final class PricingEndpoint {

    private static final int DEFAULT_PORT = 8080;
    private static final int MAX_BODY_BYTES = 65_536;
    private static final int OK = 200;
    private static final int BAD_REQUEST = 400;
    private static final int METHOD_NOT_ALLOWED = 405;
    private static final int PAYLOAD_TOO_LARGE = 413;
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private PricingEndpoint() {
    }

    public static void main(String[] args) throws IOException {
        String port = System.getenv("PRICING_PORT");
        HttpServer server = start(port == null ? DEFAULT_PORT : Integer.parseInt(port));
        System.out.println("Java pricing endpoint listening on port " + server.getAddress().getPort());
    }

    /** Starts the server. Port 0 picks a free port. */
    static HttpServer start(int port) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/price", PricingEndpoint::handlePrice);
        server.createContext("/health", exchange -> send(exchange, OK, MAPPER.createObjectNode().put("status", "ok")));
        server.start();
        return server;
    }

    private static void handlePrice(HttpExchange exchange) throws IOException {
        if (!"POST".equals(exchange.getRequestMethod())) {
            send(exchange, METHOD_NOT_ALLOWED, error("use POST"));
            return;
        }
        byte[] body;
        try (InputStream in = exchange.getRequestBody()) {
            body = in.readNBytes(MAX_BODY_BYTES + 1);
        }
        if (body.length > MAX_BODY_BYTES) {
            send(exchange, PAYLOAD_TOO_LARGE, error("body is too large"));
            return;
        }
        try {
            send(exchange, OK, price(PricingRequest.parse(body)));
        } catch (IllegalArgumentException | ArithmeticException e) {
            send(exchange, BAD_REQUEST, error(e.getMessage()));
        }
    }

    private static ObjectNode price(Order order) {
        DiscountPolicy policy = new DiscountPolicy();
        PricingService pricing = new PricingService(policy);
        RiskScorer scorer = new RiskScorer();

        long subtotal = order.subtotalCents();
        long discount = policy.discountCents(order);
        long total = pricing.priceCents(order);

        return MAPPER.createObjectNode()
                .put("orderId", order.getId())
                .put("subtotalCents", subtotal)
                .put("discountCents", discount)
                .put("shippingCents", total - Math.max(subtotal - discount, 0L))
                .put("totalCents", total)
                .put("riskScore", scorer.score(order))
                .put("requiresReview", scorer.requiresReview(order));
    }

    private static ObjectNode error(String message) {
        return MAPPER.createObjectNode().put("error", message);
    }

    private static void send(HttpExchange exchange, int status, ObjectNode json) throws IOException {
        byte[] body = MAPPER.writeValueAsBytes(json);
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.sendResponseHeaders(status, body.length);
        try (OutputStream out = exchange.getResponseBody()) {
            out.write(body);
        }
    }
}
