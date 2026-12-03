package com.pramora.testable.perf;

import java.io.File;

/** Deliberately high cyclomatic complexity. */
public class ShippingRules {

    public int fee(String region, int weight, boolean express, boolean member, boolean fragile) {
        int fee;
        switch (region) {
            case "US":
                if (weight > 50) {
                    fee = 40;
                } else if (weight > 20) {
                    fee = 25;
                } else if (weight > 5) {
                    fee = 12;
                } else {
                    fee = 6;
                }
                break;
            case "EU":
                if (weight > 50) {
                    fee = 55;
                } else if (weight > 20) {
                    fee = 35;
                } else {
                    fee = 15;
                }
                break;
            case "APAC":
                fee = weight > 20 ? 60 : 22;
                break;
            default:
                fee = 80;
        }
        if (express && !member) {
            fee *= 2;
        } else if (express && member) {
            fee += 10;
        } else if (member && weight < 5) {
            fee = 0;
        }
        if (fragile) {
            if (express || weight > 20) {
                fee += 15;
            } else {
                fee += 5;
            }
        }
        if (weight > 70 && !"US".equals(region) && !"EU".equals(region) && !"APAC".equals(region)) {
            fee += 30;
        }
        return fee;
    }
}
