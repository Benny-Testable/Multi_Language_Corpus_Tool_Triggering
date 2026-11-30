package com.pramora.testable.service;

import static org.junit.Assert.assertEquals;

import com.pramora.testable.model.Customer;
import com.pramora.testable.model.LoyaltyTier;
import com.pramora.testable.model.Order;
import com.pramora.testable.model.OrderLine;
import org.junit.Test;

public class DiscountBoundaryTest {

    private long discount(LoyaltyTier tier, int orderCount) {
        Order order = new Order("O-9", new Customer("C-9", "Test", tier, orderCount));
        order.addLine(new OrderLine("SKU-9", 1, 10_000L));
        return new DiscountPolicy().discountCents(order);
    }

    @Test
    public void loyaltyBonusStartsAtTwentyFiveOrders() {
        assertEquals(700L, discount(LoyaltyTier.GOLD, 24));
        assertEquals(900L, discount(LoyaltyTier.GOLD, 25));
    }

    @Test
    public void standardTierGetsNoDiscountUntilTheBonus() {
        assertEquals(0L, discount(LoyaltyTier.STANDARD, 2));
        assertEquals(0L, discount(LoyaltyTier.STANDARD, 3));
        assertEquals(200L, discount(LoyaltyTier.STANDARD, 25));
    }
}
