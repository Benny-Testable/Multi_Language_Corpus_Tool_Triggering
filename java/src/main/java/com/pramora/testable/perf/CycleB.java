package com.pramora.testable.perf;

/** Half of a deliberate circular dependency with CycleA. */
public final class CycleB {

    private CycleB() {
    }

    public static int pong(int depth) {
        return depth <= 0 ? 0 : 1 + CycleA.ping(depth - 1);
    }
}
