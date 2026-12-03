package com.pramora.testable.perf;

/** Deliberate race condition: shared static state changed from threads without a lock. */
public class SharedCounter {

    private static int count;

    public int runWorkers(int workers, int times) throws InterruptedException {
        count = 0;
        Thread[] threads = new Thread[workers];
        for (int i = 0; i < workers; i++) {
            threads[i] = new Thread(() -> {
                for (int j = 0; j < times; j++) {
                    count++;
                }
            });
            threads[i].start();
        }
        for (Thread thread : threads) {
            thread.join();
        }
        return count;
    }
}
