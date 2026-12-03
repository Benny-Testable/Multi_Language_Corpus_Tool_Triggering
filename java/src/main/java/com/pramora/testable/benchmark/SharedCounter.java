package com.pramora.testable.benchmark;

import java.util.ArrayList;
import java.util.List;

/** Planted performance data: threads change shared state without a lock. */
public class SharedCounter {

    private int total;

    public int addFromThreads(int workers) throws InterruptedException {
        List<Thread> threads = new ArrayList<>();
        int i;
        for (i = 0; i < workers; i++) {
            Thread thread = new Thread(() -> total++);
            threads.add(thread);
            thread.start();
        }
        for (Thread thread : threads) {
            thread.join();
        }
        return total;
    }
}
