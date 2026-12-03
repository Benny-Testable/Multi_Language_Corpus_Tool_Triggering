package com.pramora.testable.perf;

import java.util.ArrayList;
import java.util.LinkedList;
import java.util.List;
import java.util.Set;

/** Deliberate N+1 query and allocation inside a loop. */
public class ReportQueries {

    public long totalFor(FakeOrderRepository repository, List<Integer> orderIds) {
        long total = 0L;
        for (int orderId : orderIds) {
            total += repository.findTotal(orderId);
        }
        return total;
    }

    public List<String> labelsFor(FakeOrderRepository repository, List<Integer> orderIds) {
        List<String> labels = new ArrayList<>();
        for (int orderId : orderIds) {
            labels.add(orderId + ":" + repository.findTotal(orderId));
        }
        return labels;
    }

    public List<String> paddedRows(int count) {
        List<String> rows = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            int[] buffer = new int[100000];
            String text = new String(new char[1000]);
            rows.add(buffer.length + text.substring(0, 1) + i);
        }
        return rows;
    }
}
