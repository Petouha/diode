package com.petouha.diode

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt

/** What a dot looks like. What it means is up to the screen, and [DotLegend] says it. */
enum class DotTone {
    /** White on black, black on white. */
    Lit,

    /** Halfway: there, but not available. */
    Dim,

    /** Red: happening now. */
    Signal,

    /** Off, barely visible. */
    Unlit,
}

/** [value] is in any unit, as long as it is the same as the total: percent, seconds, cents, bytes. */
data class DotPart(val tone: DotTone, val value: Long)

/**
 * Spreads [parts] over [dots] dots, in order; whatever is left is lit.
 * A part above zero always gets at least one dot, otherwise a small change would not show.
 * When the parts exceed [total], every dot turns to [DotTone.Signal].
 */
fun allocateDots(parts: List<DotPart>, total: Long, dots: Int): List<DotTone> {
    val used = parts.sumOf { it.value }
    if (total <= 0 || used > total) return List(dots) { DotTone.Signal }
    val out = ArrayList<DotTone>(dots)
    var sum = 0L
    parts.forEach { part ->
        if (part.value <= 0) return@forEach
        sum += part.value
        val end = (sum.toDouble() / total * dots).roundToInt().coerceAtLeast(out.size + 1).coerceAtMost(dots)
        while (out.size < end) out += part.tone
    }
    while (out.size < dots) out += DotTone.Lit
    return out
}

internal fun DiodeColors.dot(tone: DotTone) = when (tone) {
    DotTone.Lit -> text
    DotTone.Dim -> dotDim
    DotTone.Signal -> signal
    DotTone.Unlit -> control
}

/**
 * A whole in a hundred dots: a charge, a duration, a budget. [parts] are laid from the end, in order,
 * and the rest of [total] is lit. A change spreads from dot to dot.
 */
@Composable
fun DotGrid(
    parts: List<DotPart>,
    total: Long,
    description: String,
    modifier: Modifier = Modifier,
    columns: Int = 20,
    rows: Int = 5,
) = FlashingGrid(parts, total, modifier.clearAndSetSemantics { contentDescription = description }, columns, rows) { 1f }

private const val FLASH = 500f
private const val FLASH_STEP = 9

/** How long the wave of light takes to cross [dots] dots, each one flashing twice. */
internal fun flashMillis(dots: Int): Int = (2 * FLASH).toInt() + FLASH_STEP * dots

/** The grid, and the wave of light that crosses it while [flash] goes from 0 to 1. */
@Composable
internal fun FlashingGrid(parts: List<DotPart>, total: Long, modifier: Modifier, columns: Int, rows: Int, flash: () -> Float) {
    val colors = Diode.colors
    val target = remember(parts, total, colors) { allocateDots(parts, total, columns * rows).asReversed().map(colors::dot) }
    var from by remember { mutableStateOf(target) }
    var to by remember { mutableStateOf(target) }
    val progress = remember { Animatable(1f) }
    LaunchedEffect(target) {
        if (target == to) return@LaunchedEffect
        from = to
        progress.snapTo(0f)
        to = target
        progress.animateTo(1f, tween(650, easing = FastOutSlowInEasing))
    }
    Canvas(
        modifier
            .fillMaxWidth()
            .aspectRatio(columns.toFloat() / rows),
    ) {
        val step = size.width / columns
        val time = flash() * flashMillis(to.size)
        to.forEachIndexed { i, end ->
            val local = (progress.value * 1.5f - 0.5f * i / to.size).coerceIn(0f, 1f)
            val beat = (time - i * FLASH_STEP) / FLASH
            val light = if (beat <= 0f || beat >= 2f) 0f else (beat % 1f).let { if (it < 0.4f) it / 0.4f else (1f - it) / 0.6f }
            drawCircle(lerp(lerp(from[i], end, local), colors.text, light), step * 0.4f, Offset((i % columns + 0.5f) * step, (i / columns + 0.5f) * step))
        }
    }
}

/** The legend goes with the grid: nobody can guess what a dot stands for. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun DotLegend(entries: List<Pair<DotTone, String>>, modifier: Modifier = Modifier) {
    val colors = Diode.colors
    FlowRow(modifier, horizontalArrangement = Arrangement.spacedBy(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        entries.forEach { (tone, label) ->
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                Canvas(Modifier.size(10.dp)) { drawCircle(colors.dot(tone)) }
                DiodeText(label, Diode.type.support, color = colors.textMuted)
            }
        }
    }
}
