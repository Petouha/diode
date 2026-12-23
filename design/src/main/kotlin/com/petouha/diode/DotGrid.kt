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

enum class DotTone { Spent, Latest, Reserved, Free, Over }

data class DotPart(val tone: DotTone, val amount: Long)

/**
 * Spreads [parts] over [dots] dots, in order; whatever is left is free.
 * A part above zero always gets at least one dot, otherwise a small expense would not show.
 */
fun allocateDots(parts: List<DotPart>, total: Long, dots: Int): List<DotTone> {
    val used = parts.sumOf { it.amount }
    if (total <= 0 || used > total) return List(dots) { DotTone.Over }
    val out = ArrayList<DotTone>(dots)
    var sum = 0L
    parts.forEach { part ->
        if (part.amount <= 0) return@forEach
        sum += part.amount
        val end = (sum.toDouble() / total * dots).roundToInt().coerceAtLeast(out.size + 1).coerceAtMost(dots)
        while (out.size < end) out += part.tone
    }
    while (out.size < dots) out += DotTone.Free
    return out
}

private fun DiodeColors.dot(tone: DotTone) = when (tone) {
    DotTone.Spent -> control
    DotTone.Reserved -> dotReserved
    DotTone.Latest, DotTone.Over -> signal
    DotTone.Free -> text
}

/**
 * The month's budget in a hundred dots: what is left is lit, what is spent goes dark,
 * starting from the end. A change spreads from dot to dot.
 */
@Composable
fun DotGrid(
    parts: List<DotPart>,
    total: Long,
    description: String,
    modifier: Modifier = Modifier,
    columns: Int = 20,
    rows: Int = 5,
) {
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
            .aspectRatio(columns.toFloat() / rows)
            .clearAndSetSemantics { contentDescription = description },
    ) {
        val step = size.width / columns
        to.forEachIndexed { i, end ->
            val local = (progress.value * 1.5f - 0.5f * i / to.size).coerceIn(0f, 1f)
            drawCircle(lerp(from[i], end, local), step * 0.4f, Offset((i % columns + 0.5f) * step, (i / columns + 0.5f) * step))
        }
    }
}

/** The legend goes with the grid: nobody can guess four states. */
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
