package com.pramora.testable.app;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.pramora.testable.model.Customer;
import com.pramora.testable.model.LoyaltyTier;
import com.pramora.testable.model.Order;
import com.pramora.testable.model.OrderLine;

import java.io.IOException;
import java.util.regex.Pattern;

/** Reads the body of {@code POST /price}, as described by {@code shared/schemas/order.schema.json}. */
final class PricingRequest {

    private static final Pattern ORDER_ID = Pattern.compile("^[A-Z]+-[A-Z0-9]+$");
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private PricingRequest() {
    }

    /** Builds the order, or throws {@link IllegalArgumentException} when the body breaks the contract. */
    static Order parse(byte[] body) {
        JsonNode root = readTree(body);
        String id = text(root, "id");
        if (!ORDER_ID.matcher(id).matches()) {
            throw new IllegalArgumentException("id does not match the order schema");
        }
        String customerId = text(root, "customerId");
        LoyaltyTier tier = LoyaltyTier.valueOf(root.path("customerTier").asText("STANDARD"));
        Customer customer = new Customer(customerId, customerId, tier, root.path("orderCount").asInt(0));

        Order order = new Order(id, customer);
        JsonNode lines = root.path("lines");
        if (!lines.isArray() || lines.isEmpty()) {
            throw new IllegalArgumentException("lines must be a non-empty array");
        }
        for (JsonNode line : lines) {
            order.addLine(new OrderLine(text(line, "sku"),
                    Math.toIntExact(whole(line, "quantity")), whole(line, "unitPriceCents")));
        }
        return order;
    }

    private static JsonNode readTree(byte[] body) {
        try {
            return MAPPER.readTree(body);
        } catch (IOException e) {
            throw new IllegalArgumentException("body is not valid JSON", e);
        }
    }

    private static String text(JsonNode node, String field) {
        JsonNode value = node.path(field);
        if (!value.isTextual()) {
            throw new IllegalArgumentException(field + " must be a string");
        }
        return value.asText();
    }

    private static long whole(JsonNode node, String field) {
        JsonNode value = node.path(field);
        if (!value.isIntegralNumber() || !value.canConvertToLong()) {
            throw new IllegalArgumentException(field + " must be an integer");
        }
        return value.asLong();
    }
}
