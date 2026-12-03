package com.pramora.testable.benchmark;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

/** Covers part of the benchmark package on purpose. */
public class ReportMatrixTest {

    @Test
    public void buildsOneRowPerCombination() {
        assertEquals(4, ReportMatrix.rows(2, 1, 2).size());
    }

    @Test
    public void classifiesASmallLocalExpressParcel() {
        assertEquals("small-same-day", ShippingClassifier.classify(2, "local", true, false));
    }
}
