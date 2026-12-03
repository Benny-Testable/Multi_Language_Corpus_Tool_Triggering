package com.pramora.testable.benchmark.ledger;

import com.pramora.testable.benchmark.invoice.InvoiceLabel;
import java.util.Set;

/** Planted performance data: circular dependency with the invoice package. */
public final class LedgerLabel {

    private LedgerLabel() {
    }

    public static String of(String entry) {
        return entry.startsWith(InvoiceLabel.PREFIX) ? "ledger:" + entry : entry;
    }
}
