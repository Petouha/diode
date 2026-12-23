package com.petouha.diode

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class DotsTest {
    private fun count(parts: List<DotPart>, total: Long) = allocateDots(parts, total, 100).groupingBy { it }.eachCount()

    @Test
    fun `one dot is one percent of the total`() {
        val counts = count(
            listOf(DotPart(DotTone.Unlit, 1_010), DotPart(DotTone.Signal, 20), DotPart(DotTone.Dim, 300)),
            2_000,
        )
        assertEquals(mapOf(DotTone.Unlit to 51, DotTone.Signal to 1, DotTone.Dim to 15, DotTone.Lit to 33), counts)
    }

    @Test
    fun `a small part always gets its dot`() {
        assertEquals(1, count(listOf(DotPart(DotTone.Unlit, 500), DotPart(DotTone.Signal, 1)), 2_000)[DotTone.Signal])
    }

    @Test
    fun `going over turns the whole grid red`() {
        assertEquals(mapOf(DotTone.Signal to 100), count(listOf(DotPart(DotTone.Unlit, 2_001)), 2_000))
    }

    @Test
    fun `every figure has its dot characters`() {
        assertTrue(DotFont.supports("0123456789 .,:%+-"))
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
