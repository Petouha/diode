package com.petouha.diode

import org.junit.Assert.assertEquals
import org.junit.Test

class TilesTest {
    private fun pack(vararg spans: TileSpan) = packTiles(spans.toList()).map { it.column to it.row }

    @Test
    fun `two squares fit side by side`() {
        assertEquals(listOf(0 to 0, 2 to 0, 0 to 2), pack(TileSpan.Square, TileSpan.Square, TileSpan.Square))
    }

    @Test
    fun `small tiles fill the gaps`() {
        assertEquals(
            listOf(0 to 0, 2 to 0, 2 to 1, 3 to 1, 0 to 2),
            pack(TileSpan.Square, TileSpan.Pill, TileSpan.Round, TileSpan.Round, TileSpan.Round),
        )
    }

    @Test
    fun `a pill is never split in two`() {
        assertEquals(
            listOf(0 to 0, 1 to 0, 2 to 0, 0 to 1, 3 to 0),
            pack(TileSpan.Round, TileSpan.Round, TileSpan.Round, TileSpan.Pill, TileSpan.Round),
        )
    }
}
