package com.pramora.testable.remote;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.pramora.testable.model.LoyaltyTier;

/**
 * REST client for the Python pricing service. The fields are fixed by
 * contracts/pricing-quote.json.
 */
public class PricingClient {

    private static final Duration TIMEOUT = Duration.ofSeconds(5);
    private static final Pattern CODE = Pattern.compile("[A-Za-z]+");

    private final URI quoteUri;
    private final HttpClient http = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .connectTimeout(TIMEOUT)
            .build();

    public PricingClient(String baseUrl) {
        this.quoteUri = URI.create(baseUrl + "/quote");
    }

    public RemoteQuote quote(LoyaltyTier tier, int units, String channel, String region, long amountCents)
            throws IOException, InterruptedException {
        String body = String.format(Locale.ROOT,
                "{\"tier\":\"%s\",\"units\":%d,\"channel\":\"%s\",\"region\":\"%s\",\"amount\":%s}",
                serviceTier(tier), units, requireCode(channel), requireCode(region),
                BigDecimal.valueOf(amountCents, 2).toPlainString());
        HttpRequest request = HttpRequest.newBuilder(quoteUri)
                .timeout(TIMEOUT)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
        HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new IOException("pricing service returned HTTP " + response.statusCode());
        }
        String json = response.body();
        return new RemoteQuote(cents(json, "net"), cents(json, "tax"), cents(json, "total"));
    }

    /** The pricing service has no platinum tier; platinum is quoted at its highest tier. */
    static String serviceTier(LoyaltyTier tier) {
        LoyaltyTier quoted = tier == LoyaltyTier.PLATINUM ? LoyaltyTier.GOLD : tier;
        return quoted.name().toLowerCase(Locale.ROOT);
    }

    private static String requireCode(String value) {
        if (value == null || !CODE.matcher(value).matches()) {
            throw new IllegalArgumentException("channel and region must be letters only");
        }
        return value;
    }

    private static long cents(String json, String field) throws IOException {
        Matcher matcher = Pattern.compile("\"" + field + "\"\\s*:\\s*([0-9]+(?:\\.[0-9]+)?)").matcher(json);
        if (!matcher.find()) {
            throw new IOException("pricing service response has no field " + field);
        }
        return new BigDecimal(matcher.group(1)).movePointRight(2)
                .setScale(0, RoundingMode.HALF_UP).longValueExact();
    }
}
