package com.pramora.testable.app;

import static org.junit.Assert.assertEquals;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;

import java.io.File;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.HashSet;
import java.util.Set;
import org.junit.AfterClass;
import org.junit.BeforeClass;
import org.junit.Test;

public class PricingEndpointTest {

    private static final ObjectMapper MAPPER = new ObjectMapper();
    private static final String ORDER = "{\"id\":\"ORD-1\",\"customerId\":\"C-1\",\"customerTier\":\"GOLD\","
            + "\"lines\":[{\"sku\":\"SKU-A\",\"quantity\":4,\"unitPriceCents\":2500}]}";

    private static HttpServer server;

    @BeforeClass
    public static void startServer() throws IOException {
        server = PricingEndpoint.start(0);
    }

    @AfterClass
    public static void stopServer() {
        server.stop(0);
    }

    @Test
    public void pricesTheOrderInTheRequest() throws Exception {
        HttpResponse<String> response = post(ORDER);
        assertEquals(200, response.statusCode());
        JsonNode json = MAPPER.readTree(response.body());
        assertEquals("ORD-1", json.get("orderId").asText());
        assertEquals(10_000L, json.get("subtotalCents").asLong());
        assertEquals(700L, json.get("discountCents").asLong());
        assertEquals(0L, json.get("shippingCents").asLong());
        assertEquals(9_300L, json.get("totalCents").asLong());
    }

    @Test
    public void responseHasExactlyTheFieldsOfTheSharedSchema() throws Exception {
        JsonNode schema = MAPPER.readTree(new File("../shared/schemas/pricing-response.schema.json"));
        Set<String> required = new HashSet<>();
        schema.get("required").forEach(name -> required.add(name.asText()));
        Set<String> returned = new HashSet<>();
        MAPPER.readTree(post(ORDER).body()).fieldNames().forEachRemaining(returned::add);
        assertEquals(required, returned);
    }

    @Test
    public void rejectsBodiesThatBreakTheContract() throws Exception {
        assertEquals(400, post("not json").statusCode());
        assertEquals(400, post(ORDER.replace("ORD-1", "bad id")).statusCode());
        assertEquals(400, post(ORDER.replace("\"quantity\":4", "\"quantity\":1.5")).statusCode());
        assertEquals(400, post(ORDER.replace("GOLD", "BRONZE")).statusCode());
        assertEquals(400, post("{\"id\":\"ORD-1\",\"customerId\":\"C-1\",\"lines\":[]}").statusCode());
    }

    @Test
    public void rejectsOtherMethodsAndOversizedBodies() throws Exception {
        assertEquals(405, send(request("/price").GET()).statusCode());
        assertEquals(413, post("x".repeat(70_000)).statusCode());
        assertEquals(200, send(request("/health").GET()).statusCode());
    }

    private static HttpResponse<String> post(String body) throws Exception {
        return send(request("/price").POST(HttpRequest.BodyPublishers.ofString(body)));
    }

    private static HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(URI.create("http://localhost:" + server.getAddress().getPort() + path));
    }

    private static HttpResponse<String> send(HttpRequest.Builder builder) throws Exception {
        return HttpClient.newHttpClient().send(builder.build(), HttpResponse.BodyHandlers.ofString());
    }
}
