package com.pramora.testable.util;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class InputSanitizerBoundaryTest {

    private static String letters(int n) {
        StringBuilder b = new StringBuilder();
        for (int i = 0; i < n; i++) {
            b.append('a');
        }
        return b.toString();
    }

    @Test
    public void keepsExactlySixtyFourCharacters() {
        assertEquals(64, InputSanitizer.sanitize(letters(64)).length());
        assertEquals(64, InputSanitizer.sanitize(letters(65)).length());
        assertEquals(63, InputSanitizer.sanitize(letters(63)).length());
    }
}
