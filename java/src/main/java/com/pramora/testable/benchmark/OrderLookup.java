package com.pramora.testable.benchmark;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Planted performance data: one database query per id (N+1). Not production code. */
public final class OrderLookup {

    private OrderLookup() {
    }

    public static List<String> statuses(PreparedStatement statement, List<String> ids) throws SQLException {
        List<String> found = new ArrayList<>();
        int i;
        for (i = 0; i < ids.size(); i++) {
            String id = ids.get(i);
            statement.setString(1, id);
            try (ResultSet rows = statement.executeQuery()) {
                if (rows.next()) {
                    found.add(rows.getString(1));
                }
            }
        }
        return found;
    }
}
