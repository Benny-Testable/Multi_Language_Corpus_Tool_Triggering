package com.pramora.testable.service;

import java.io.IOException;

import com.pramora.testable.model.Order;
import com.pramora.testable.model.OrderLine;
import com.pramora.testable.remote.PricingClient;
import com.pramora.testable.remote.RemoteQuote;

/**
 * Checks an order out across both languages: the Python pricing service decides
 * discount and tax, and the Java side adds shipping.
 */
public class CheckoutService {

    private final PricingClient client;
    private final PricingService pricing;

    public CheckoutService(PricingClient client, PricingService pricing) {
        this.client = client;
        this.pricing = pricing;
    }

    public RemoteQuote quote(Order order, String channel, String region)
            throws IOException, InterruptedException {
        int units = order.getLines().stream().mapToInt(OrderLine::getQuantity).sum();
        return client.quote(order.getCustomer().getTier(), units, channel, region, order.subtotalCents());
    }

    public long payableCents(Order order, RemoteQuote quote) {
        return quote.getTotalCents() + pricing.shippingCents(order, quote.getNetCents());
    }
}
