package com.petouha.diode

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.min

/**
 * Characters on a 5x7 dot matrix.
 * Table (tokens/dots.json) taken from nothing-os5-concepts, (c) 2026 Yehia Seyam, MIT license
 * (docs/licenses/nothing-os5-concepts-MIT.txt).
 */
object DotFont {
    const val ROWS = 7

    private fun normalize(c: Char) = if (c.isWhitespace() || c == '\u00A0') ' ' else c.uppercaseChar()

    fun supports(text: String): Boolean = text.all { normalize(it) in DotGlyphs }

    /**
     * Lit dots, indexed [row][column]. An empty column separates two characters.
     * The grid gains two rows at the top for an accent, two at the bottom for a cedilla.
     */
    fun grid(text: String): Array<BooleanArray> {
        val chars = text.map(::normalize)
        val shapes = chars.map { DotGlyphs[it] ?: DotGlyphs.getValue(' ') }
        fun above(i: Int) = if (shapes[i].size > ROWS && chars[i] != 'Ç') 2 else 0
        val top = shapes.indices.maxOfOrNull(::above) ?: 0
        val height = shapes.indices.maxOfOrNull { top - above(it) + shapes[it].size } ?: ROWS
        val columns = shapes.sumOf { it[0].length } + (shapes.size - 1).coerceAtLeast(0)
        val out = Array(height) { BooleanArray(columns) }
        var left = 0
        shapes.forEachIndexed { i, shape ->
            shape.forEachIndexed { row, line ->
                line.forEachIndexed { column, cell -> if (cell == '#') out[top - above(i) + row][left + column] = true }
            }
            left += shape[0].length + 1
        }
        return out
    }
}

/**
 * The figure the screen exists for, in large, once per screen; or a small label:
 * a date, a unit, a place. Never a sentence.
 * The pitch tightens on its own when the text is too long for the width.
 * When the text changes, dots go dark and light up from one digit to the next.
 */
@Composable
fun DotText(
    text: String,
    modifier: Modifier = Modifier,
    maxPitch: Dp = 2.dp,
    color: Color = Diode.colors.text,
    spokenText: String = text,
) {
    var from by remember { mutableStateOf(DotFont.grid(text)) }
    var to by remember { mutableStateOf(from) }
    val progress = remember { Animatable(1f) }
    LaunchedEffect(text) {
        val next = DotFont.grid(text)
        if (next.contentDeepEquals(to)) return@LaunchedEffect
        from = to
        progress.snapTo(0f)
        to = next
        progress.animateTo(1f, tween(450, easing = DiodeMotion.Out))
    }
    BoxWithConstraints(modifier.clearAndSetSemantics { contentDescription = spokenText }) {
        fun pitchOf(grid: Array<BooleanArray>) = min(maxPitch, maxWidth / grid[0].size.coerceAtLeast(1))
        val pitch = pitchOf(to)
        val oldPitch = pitchOf(from)
        Canvas(Modifier.size(pitch * to[0].size, pitch * to.size)) {
            val done = progress.value >= 1f
            // A dot lit in both texts stays put: only what changes is animated.
            fun Array<BooleanArray>.lit(row: Int, column: Int) = getOrNull(row)?.getOrNull(column) == true
            fun kept(row: Int, column: Int) = pitch == oldPitch && from.lit(row, column) && to.lit(row, column)
            fun dots(grid: Array<BooleanArray>, step: Float, size: (row: Int, column: Int) -> Float) {
                grid.forEachIndexed { row, cells ->
                    cells.forEachIndexed { column, lit ->
                        if (lit) drawCircle(color, step * 0.47f * size(row, column), Offset((column + 0.5f) * step, (row + 0.5f) * step))
                    }
                }
            }
            // Left to right, the way we read.
            fun local(column: Int) = (progress.value * 1.5f - 0.5f * column / to[0].size.coerceAtLeast(1)).coerceIn(0f, 1f)
            if (!done) dots(from, oldPitch.toPx()) { row, column -> if (kept(row, column)) 0f else 1f - local(column) }
            dots(to, pitch.toPx()) { row, column -> if (done || kept(row, column)) 1f else local(column) }
        }
    }
}
