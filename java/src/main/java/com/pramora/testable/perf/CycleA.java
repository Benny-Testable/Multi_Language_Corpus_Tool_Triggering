package com.pramora.testable.perf;

/** Half of a deliberate circular dependency with CycleB. */
public final class CycleA {

    private CycleA() {
    }

    public static int ping(int depth) {
        return depth <= 0 ? 0 : 1 + CycleB.pong(depth - 1);
    }
}
