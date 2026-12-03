package com.pramora.testable.benchmark;

import java.util.Locale;

/** Planted performance data: one method with many branches. */
public final class ShippingClassifier {

    private ShippingClassifier() {
    }

    public static String classify(int weight, String zone, boolean express, boolean fragile) {
        String band;
        if (weight <= 0) {
            band = "invalid";
        } else if (weight < 5) {
            band = "small";
        } else if (weight < 20) {
            band = "medium";
        } else if (weight < 50) {
            band = "large";
        } else {
            band = "freight";
        }
        switch (zone) {
            case "local":
                band += express ? "-same-day" : "-next-day";
                break;
            case "national":
                band += express && !fragile ? "-air" : "-road";
                break;
            case "international":
                band += weight > 20 || fragile ? "-sea" : "-air";
                break;
            default:
                band += "-unknown";
                break;
        }
        if (fragile && express) {
            band += "-priority-care";
        } else if (fragile) {
            band += "-care";
        }
        return band;
    }
}
