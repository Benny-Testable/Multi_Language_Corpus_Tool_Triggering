package com.pramora.testable.perf;

import java.util.HashMap;
import java.util.Map;

/** In-memory stand-in for a database; counts every query. */
public class FakeOrderRepository {

    private final Map<Integer, Long> rows;
    private int queries;

    public FakeOrderRepository(Map<Integer, Long> rows) {
        this.rows = new HashMap<>(rows);
    }

    public long findTotal(int orderId) {
        queries++;
        return rows.getOrDefault(orderId, 0L);
    }

    public int getQueries() {
        return queries;
    }
}
