package com.petouha.diode

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** What docs/design-system.md promises and a machine can enforce. */
class DoctrineTest {
    private fun contrast(a: Color, b: Color): Float {
        val (hi, lo) = listOf(a.luminance(), b.luminance()).sortedDescending()
        return (hi + 0.05f) / (lo + 0.05f)
    }

    private fun check(name: String, minimum: Float, front: Color, back: Color) {
        val ratio = contrast(front, back)
        assertTrue("$name: $ratio instead of $minimum", ratio >= minimum)
    }

    @Test
    fun `text is readable on every surface`() {
        listOf(DarkColors, LightColors).forEach { c ->
            val theme = if (c.isDark) "dark" else "light"
            listOf("page" to c.page, "card" to c.card, "control" to c.control).forEach { (surface, back) ->
                check("$theme, text on $surface", 4.5f, c.text, back)
                check("$theme, muted text on $surface", 4.5f, c.textMuted, back)
                check("$theme, signal text on $surface", 4.5f, c.signalText, back)
            }
            check("$theme, filled button", 4.5f, c.onFilled, c.filled)
        }
    }

    @Test
    fun `dots and outlines are visible`() {
        listOf(DarkColors, LightColors).forEach { c ->
            val theme = if (c.isDark) "dark" else "light"
            check("$theme, dim dot", 3f, c.dotDim, c.card)
            check("$theme, outline on page", 3f, c.outline, c.page)
            check("$theme, signal", 3f, c.signal, c.page)
            check("$theme, outline on card", 3f, c.outline, c.card)
        }
    }

    @Test
    fun `no hardcoded color outside the tokens`() {
        val literal = Regex("""Color\(0x|Color\.(?!Transparent\b|Unspecified\b)[A-Z]\w+""")
        val offenders = listOf("src/main/kotlin", "../money/src/main/kotlin").asSequence().flatMap { File(it).walkTopDown() }
            .filter { it.extension == "kt" && it.name != "Tokens.kt" }
            .flatMap { f -> f.readLines().filter { literal.containsMatchIn(it) }.map { "${f.name}: ${it.trim()}" } }
            .toList()
        assertEquals(emptyList<String>(), offenders)
    }
}
