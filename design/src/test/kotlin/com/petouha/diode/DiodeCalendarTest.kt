package com.petouha.diode

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class DiodeCalendarTest {
    @Test
    fun `days keep their order, and every row is full`() {
        val rows = calendarRows(30, lead = 4)
        assertEquals(listOf(null, null, null, null, 0, 1, 2), rows.first())
        assertEquals(listOf(24, 25, 26, 27, 28, 29, null), rows.last())
        assertTrue(rows.all { it.size == 7 })
        assertEquals((0 until 30).toList(), rows.flatten().filterNotNull())
    }

    @Test
    fun `a period that fills its weeks has no empty place`() {
        assertEquals(listOf((0..6).toList(), (7..13).toList()), calendarRows(14, lead = 0))
    }
}
