package com.petouha.diode

import org.junit.Assert.assertEquals
import org.junit.Test

class DotColumnsTest {
    @Test
    fun `a column fills with its share`() {
        assertEquals(0, columnDots(0f, 42))
        assertEquals(21, columnDots(0.5f, 42))
        assertEquals(42, columnDots(1f, 42))
    }

    @Test
    fun `something small still shows, and nothing overflows`() {
        assertEquals(1, columnDots(0.001f, 42))
        assertEquals(42, columnDots(1.4f, 42))
    }
}
