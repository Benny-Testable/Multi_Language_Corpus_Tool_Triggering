package com.pramora.testable.config;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class PricingSettingsPropertyTest {

    private static final String KEY = "pricing.api.token";

    @Test
    public void systemPropertyConfiguresTheToken() {
        System.setProperty(KEY, "configured");
        try {
            assertTrue(PricingSettings.tokenConfigured());
        } finally {
            System.clearProperty(KEY);
        }
    }

    @Test
    public void noEnvironmentAndNoPropertyMeansNotConfigured() {
        System.clearProperty(KEY);
        String env = System.getenv("PRICING_API_TOKEN");
        if (env == null || env.isBlank()) {
            assertFalse(PricingSettings.tokenConfigured());
        }
    }
}
