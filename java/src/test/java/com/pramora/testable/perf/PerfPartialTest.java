package com.pramora.testable.perf;

import static org.junit.Assert.assertEquals;

import java.util.List;
import java.util.Map;

import org.junit.Test;

/** Covers only part of the perf package, so its coverage is deliberately partial. */
public class PerfPartialTest {

    @Test
    public void oneQueryPerOrder() {
        FakeOrderRepository repository = new FakeOrderRepository(Map.of(1, 10L, 2, 20L));
        assertEquals(30L, new ReportQueries().totalFor(repository, List.of(1, 2)));
        assertEquals(2, repository.getQueries());
    }

    @Test
    public void tripleSum() {
        assertEquals(10L, new MatrixTotals().tripleSum(new int[][][] {{{1, 2}, {3}}, {{4}}}));
    }

    @Test
    public void usLightParcel() {
        assertEquals(6, new ShippingRules().fee("US", 2, false, false, false));
    }
}
