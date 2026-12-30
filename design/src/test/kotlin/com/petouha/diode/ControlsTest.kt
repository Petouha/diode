package com.petouha.diode

import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntRect
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import java.time.DayOfWeek
import java.time.YearMonth
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ControlsTest {
    @Test
    fun `a slider stops on its steps, and never past its end`() {
        assertEquals(42f, nearestStep(42.4f, 0f..100f, 1f))
        assertEquals(1f, nearestStep(-3f, 1f..5f, 1f))
        // 10 is not a step from 0 by 3: like the web, it stops at 9.
        assertEquals(9f, nearestStep(10f, 0f..10f, 3f))
        assertEquals(1f, nearestStep(1f, 0f..1f, 0.1f), 0.0001f)
        assertEquals(0.37f, nearestStep(0.37f, 0f..1f, 0f))
        assertEquals(2f, nearestStep(Float.NaN, 2f..4f, 1f))
        assertEquals(3f, nearestStep(9f, 3f..3f, 1f))
    }

    @Test
    fun `a stepper stays in its range, even at the edge of numbers`() {
        assertEquals(8, stepped(7, 3, 1..8))
        assertEquals(1, stepped(2, -3, 1..8))
        assertEquals(Int.MAX_VALUE, stepped(Int.MAX_VALUE, 1, 0..Int.MAX_VALUE))
    }

    @Test
    fun `a curve goes from its lowest dot to its highest`() {
        assertEquals(listOf(0, 4, 8), curveTops(listOf(0f, 5f, 10f), 0f, null, 9))
        assertEquals(listOf(0, 8), curveTops(listOf(-5f, 50f), 0f, 10f, 9))
        assertEquals(listOf(0, 0), curveTops(listOf(0f, 0f), 0f, null, 9))
        assertEquals(emptyList<Int>(), curveTops(emptyList(), 0f, null, 9))
    }

    @Test
    fun `time is written the way it is read`() {
        assertEquals(listOf("0:00", "15:25", "1:02:05"), listOf(0, 925, 3725).map(::clock))
    }

    @Test
    fun `a countdown follows the clock`() {
        var now = 50_000L
        val ticker = Ticker { now }
        assertEquals(1000L, ticker.wait(10))
        now += 1003
        assertEquals(9, ticker.tick())
        // Three milliseconds late, it catches up.
        assertEquals(997L, ticker.wait(9))
        // The app was in the background for a while.
        now += 5500
        assertEquals(0L, ticker.wait(9))
        assertEquals(4, ticker.tick())
        now += 60_000
        assertEquals(0, ticker.tick())
    }

    @Test
    fun `woken up a millisecond early, a countdown waits for the rest`() {
        var now = 0L
        val ticker = Ticker { now }
        ticker.wait(3)
        now += 999
        assertEquals(3, ticker.tick())
        assertEquals(1L, ticker.wait(3))
        now += 1
        assertEquals(2, ticker.tick())
    }

    @Test
    fun `a pause stops the clock`() {
        var now = 0L
        val ticker = Ticker { now }
        ticker.wait(10)
        now += 1000
        assertEquals(9, ticker.tick())
        ticker.stop()
        now += 60_000
        assertEquals(1000L, ticker.wait(9))
    }

    @Test
    fun `a month starts on the right day of the week`() {
        assertEquals(1, YearMonth.of(2026, 12).lead(DayOfWeek.MONDAY))
        assertEquals(2, YearMonth.of(2026, 12).lead(DayOfWeek.SUNDAY))
        assertEquals(0, YearMonth.of(2027, 2).lead(DayOfWeek.MONDAY))
    }

    @Test
    fun `a list opens where there is room`() {
        fun place(top: Int) = BesideField(8).calculatePosition(IntRect(20, top, 380, top + 56), IntSize(400, 800), LayoutDirection.Ltr, IntSize(360, 300))
        assertEquals(IntOffset(20, 164), place(100))
        assertEquals(IntOffset(20, 292), place(600))
    }

    @Test
    fun `a toast only hides its own message, and acts once`() {
        val toast = ToastState()
        var undone = 0
        val hideFirst = toast.show("Alarm saved")
        toast.show("Alarm removed", "Undo") { undone++ }
        hideFirst()
        assertTrue(toast.visible)
        toast.act()
        toast.act()
        assertFalse(toast.visible)
        assertEquals(1, undone)
    }
}
