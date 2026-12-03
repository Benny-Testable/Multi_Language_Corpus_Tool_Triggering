package com.pramora.testable.app;

import com.pramora.testable.model.Customer;
import com.pramora.testable.model.LoyaltyTier;
import com.pramora.testable.model.Order;
import com.pramora.testable.model.OrderLine;
import com.pramora.testable.service.DiscountPolicy;
import com.pramora.testable.service.PricingService;
import com.pramora.testable.analysis.RiskScorer;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpExchange;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

/**
 * Lightweight HTTP pricing endpoint so the TypeScript gateway can call
 * the Java pricing engine over HTTP.
 *
 * <p>Start: {@code java -cp target/classes com.pramora.testable.app.PricingEndpoint}
 * <br>GET /price?ref=O-1234 returns JSON consumed by the TS gateway.</p>
 */
public final class PricingEndpoint {

    private static final int PORT = 8080;
    private static final int DEMO_ORDER_COUNT = 12;

    private PricingEndpoint() {
    }

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);
        server.createContext("/price", PricingEndpoint::handlePrice);
        server.createContext("/health", PricingEndpoint::handleHealth);
        server.start();
        System.out.println("Java pricing endpoint listening on port " + PORT);
    }

    private static void handlePrice(HttpExchange exchange) throws IOException {
        String query = exchange.getRequestURI().getQuery();
        String ref = "O-DEMO";
        if (query != null && query.startsWith("ref=")) {
            ref = query.substring(4);
        }

        Order order = new Order(ref, new Customer("C-1", "Demo", LoyaltyTier.GOLD, DEMO_ORDER_COUNT));
        order.addLine(new OrderLine("SKU-1", 2, 1999L));
        order.addLine(new OrderLine("SKU-2", 1, 4999L));

        PricingService pricing = new PricingService(new DiscountPolicy());
        RiskScorer scorer = new RiskScorer();

        String json = String.format(
            "{\"orderId\":\"%s\",\"totalCents\":%d,\"riskScore\":%.2f,\"requiresReview\":%b}",
            ref, pricing.priceCents(order), scorer.score(order), scorer.requiresReview(order)
        );

        byte[] body = json.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.sendResponseHeaders(200, body.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(body);
        }
    }

    private static void handleHealth(HttpExchange exchange) throws IOException {
        byte[] body = "{\"status\":\"ok\"}".getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        exchange.sendResponseHeaders(200, body.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(body);
        }
    }
}
