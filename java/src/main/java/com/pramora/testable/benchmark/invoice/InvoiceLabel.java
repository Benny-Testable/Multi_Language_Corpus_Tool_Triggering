package com.pramora.testable.benchmark.invoice;

import com.pramora.testable.benchmark.ledger.LedgerLabel;
import java.util.Map;

/** Planted performance data: circular dependency with the ledger package. */
public final class InvoiceLabel {

    public static final String PREFIX = "INV";

    private InvoiceLabel() {
    }

    public static String of(int id) {
        return LedgerLabel.of(PREFIX + "-" + id);
    }
}
