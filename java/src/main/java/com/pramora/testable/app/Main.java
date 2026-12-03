package com.pramora.testable.app;

import java.io.IOException;

import com.pramora.testable.analysis.RiskScorer;
import com.pramora.testable.model.Customer;
import com.pramora.testable.model.LoyaltyTier;
import com.pramora.testable.model.Order;
import com.pramora.testable.model.OrderLine;
import com.pramora.testable.remote.PricingClient;
import com.pramora.testable.remote.RemoteQuote;
import com.pramora.testable.service.CheckoutService;
import com.pramora.testable.service.DiscountPolicy;
import com.pramora.testable.service.PricingService;
import com.pramora.testable.util.InputSanitizer;

/**
 * Entry point. Prices one order supplied on the command line, then checks it out
 * through the Python pricing service. Arguments: [reference] [channel] [region].
 */
public final class Main {

    private Main() {
    }

    private static final String DEFAULT_PRICING_URL = "http://127.0.0.1:8765";

    public static void main(String[] args) {
        String reference = args.length > 0 ? InputSanitizer.sanitize(args[0]) : "O-DEMO";
        Order order = new Order(reference, new Customer("C-1", "Demo", LoyaltyTier.GOLD, 12));
        order.addLine(new OrderLine("SKU-1", 2, 1999L));
        order.addLine(new OrderLine("SKU-2", 1, 4999L));

        PricingService pricing = new PricingService(new DiscountPolicy());
        RiskScorer scorer = new RiskScorer();

        System.out.println("order      : " + order.getId());
        System.out.println("placed     : " + order.getPlacedOn());
        System.out.println("lines      : " + order.lineCount());
        System.out.println("subtotal   : " + order.subtotalCents());
        System.out.println("largest    : " + order.largestLine().map(OrderLine::getSku).orElse("-"));
        System.out.println("total      : " + pricing.priceCents(order));
        System.out.println("risk score : " + scorer.score(order));
        System.out.println("review     : " + scorer.requiresReview(order));

        String channel = args.length > 1 ? args[1] : "retail";
        String region = args.length > 2 ? args[2] : "US";
        checkout(order, new CheckoutService(new PricingClient(pricingUrl()), pricing), channel, region);
    }

    private static String pricingUrl() {
        String configured = System.getenv("PRICING_SERVICE_URL");
        return configured == null || configured.isEmpty() ? DEFAULT_PRICING_URL : configured;
    }

    private static void checkout(Order order, CheckoutService checkout, String channel, String region) {
        try {
            RemoteQuote quote = checkout.quote(order, channel, region);
            System.out.println("quoted net : " + quote.getNetCents());
            System.out.println("quoted tax : " + quote.getTaxCents());
            System.out.println("payable    : " + checkout.payableCents(order, quote));
        } catch (IOException problem) {
            System.out.println("quote      : unavailable (" + problem.getMessage() + ")");
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            System.out.println("quote      : interrupted");
        }
    }
}
