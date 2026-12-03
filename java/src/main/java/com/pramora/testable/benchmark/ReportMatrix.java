package com.pramora.testable.benchmark;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

/** Planted performance data: three nested loops with allocation inside them. */
public final class ReportMatrix {

    private ReportMatrix() {
    }

    public static List<String> rows(int regions, int months, int products) {
        List<String> rows = new ArrayList<>();
        int r;
        int m;
        int p;
        for (r = 0; r < regions; r++) {
            for (m = 0; m < months; m++) {
                for (p = 0; p < products; p++) {
                    StringBuilder cell = new StringBuilder();
                    cell.append(r).append('/').append(m).append('/').append(p);
                    rows.add(cell.toString());
                }
            }
        }
        return rows;
    }
}
