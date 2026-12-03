package com.pramora.testable.remote;

/** A quote returned by the Python pricing service, converted to cents. */
public final class RemoteQuote {

    private final long netCents;
    private final long taxCents;
    private final long totalCents;

    public RemoteQuote(long netCents, long taxCents, long totalCents) {
        this.netCents = netCents;
        this.taxCents = taxCents;
        this.totalCents = totalCents;
    }

    public long getNetCents() {
        return netCents;
    }

    public long getTaxCents() {
        return taxCents;
    }

    public long getTotalCents() {
        return totalCents;
    }
}
