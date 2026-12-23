package com.petouha.diode

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class DotsTest {
    private fun count(parts: List<DotPart>, total: Long) = allocateDots(parts, total, 100).groupingBy { it }.eachCount()

    @Test
    fun `one dot is one percent of the budget`() {
        val counts = count(
            listOf(DotPart(DotTone.Spent, 1_010_00), DotPart(DotTone.Latest, 20_00), DotPart(DotTone.Reserved, 300_00)),
            2_000_00,
        )
        assertEquals(mapOf(DotTone.Spent to 51, DotTone.Latest to 1, DotTone.Reserved to 15, DotTone.Free to 33), counts)
    }

    @Test
    fun `a small expense always gets its dot`() {
        assertEquals(1, count(listOf(DotPart(DotTone.Spent, 500_00), DotPart(DotTone.Latest, 1_00)), 2_000_00)[DotTone.Latest])
    }

    @Test
    fun `going over lights the whole grid`() {
        assertEquals(mapOf(DotTone.Over to 100), count(listOf(DotPart(DotTone.Spent, 2_000_01)), 2_000_00))
    }

    @Test
    fun `every displayed amount has its dot characters`() {
        assertTrue(DotFont.supports(Money.format(-1_234_567_89)))
        assertEquals(DotFont.ROWS, DotFont.grid("816.60").size)
    }

    @Test
    fun `an accent sticks out without moving the letter`() {
        val plain = DotFont.grid("E")
        val accented = DotFont.grid("É")
        assertEquals(DotFont.ROWS + 2, accented.size)
        assertTrue(plain.indices.all { plain[it].contentEquals(accented[it + 2]) })
    }
}
