package com.pramora.testable.perf;

/** Deliberate nested loops, three and four levels deep. */
public class MatrixTotals {

    public long tripleSum(int[][][] cube) {
        long total = 0L;
        for (int[][] plane : cube) {
            for (int[] row : plane) {
                for (int value : row) {
                    total += value;
                }
            }
        }
        return total;
    }

    public String pairGrid(int size) {
        String cells = "";
        for (int x = 0; x < size; x++) {
            for (int y = 0; y < size; y++) {
                for (int z = 0; z < size; z++) {
                    cells += x + "," + y + "," + z + ";";
                }
            }
        }
        return cells;
    }

    public int matchingQuads(int[] values, int target) {
        int found = 0;
        for (int a : values) {
            for (int b : values) {
                for (int c : values) {
                    for (int d : values) {
                        if (a + b + c + d == target) {
                            found++;
                        }
                    }
                }
            }
        }
        return found;
    }
}
