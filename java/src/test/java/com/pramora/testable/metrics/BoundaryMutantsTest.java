package com.pramora.testable.metrics;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

/** Boundary-value tests: one value on each side of every comparison, so changed boundaries are caught. */
public class BoundaryMutantsTest {

    @Test
    public void firstPairScansEveryIndexWithoutReadingPastTheEnd() {
        assertEquals(-1, new CognitiveLab().findFirstPair(new int[] {1, 2}, 100));
    }

    @Test
    public void firstPairStopsOnceTheSumIsTooLarge() {
        // 3 + 3 = 6 > 1 * 4 stops the search before the pair (0, 2) that sums to 1.
        assertEquals(-1, new CognitiveLab().findFirstPair(new int[] {3, 3, -2}, 1));
    }

    @Test
    public void oddRowFirstColumnHasNoLeftNeighbour() {
        assertEquals(0, new CognitiveLab().scoreMatrix(new int[][] {{0, 0}, {6, 0}}, 5));
    }

    @Test
    public void leftNeighbourEqualToThresholdDoesNotCount() {
        assertEquals(0, new CognitiveLab().scoreMatrix(new int[][] {{0, 0}, {5, 6}}, 5));
        assertEquals(2, new CognitiveLab().scoreMatrix(new int[][] {{0, 0}, {6, 6}}, 5));
    }

    @Test
    public void processClampsEachValue() {
        PathLab lab = new PathLab();
        assertEquals(15, lab.process(new int[] {-5, 20}));
        assertEquals(90, lab.process(new int[] {-50, 100}));
        assertEquals(100, lab.process(new int[] {150}));
        assertEquals(7, lab.process(new int[] {0, 7}));
        assertEquals(0, lab.process(new int[] {-3}));
        assertEquals(0, lab.process(new int[] {0}));
    }

    @Test
    public void loyaltyPointsCapAtFiveHundred() {
        ComplexityLab lab = new ComplexityLab();
        assertEquals(500, lab.loyaltyPoints(10_000, false, false));
        assertEquals(10, lab.loyaltyPoints(100, false, false));
    }

    @Test
    public void clampKeepsValuesInsideTheRange() {
        LogicLab lab = new LogicLab();
        assertEquals(5, lab.clamp(5, 1, 10));
        assertEquals(1, lab.clamp(-3, 1, 10));
        assertEquals(10, lab.clamp(20, 1, 10));
        assertEquals(1, lab.clamp(1, 1, 10));
        assertEquals(10, lab.clamp(10, 1, 10));
    }

    @Test
    public void computeTotalCapsAtMaxItems() {
        LintLab lab = new LintLab();
        assertEquals(9, lab.Compute_total(4, 5));
        assertEquals(10, lab.Compute_total(6, 7));
    }

    @Test
    public void definitionsWithEqualSidesTakesTheElseBranch() {
        // a=3,b=2: x=4,y=4 -> y=0 -> z=4*10+0
        assertEquals(40, new DefUseLab().definitions(3, 2));
    }

    @Test
    public void loopUseSkipsZeroAndNegatives() {
        assertEquals(4, new DefUseLab().loopUse(new int[] {-3, 0, 4}));
    }
}
