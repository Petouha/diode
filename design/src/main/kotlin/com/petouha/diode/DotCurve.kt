package com.petouha.diode

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import kotlin.math.roundToInt

/** Which of [rows] dots each value lights, from 0 at the bottom. */
internal fun curveTops(values: List<Float>, min: Float, max: Float?, rows: Int): List<Int> {
    val top = max ?: values.maxOrNull() ?: min
    return values.map { value ->
        val share = (value - min) / (top - min)
        // With no height at all, everything is at the bottom.
        if (top <= min || share.isNaN()) 0 else (share.coerceIn(0f, 1f) * (rows - 1)).roundToInt()
    }
}

/**
 * How something went: one column of dots per value, from the oldest to the latest, up to about thirty.
 * It shows a shape, not exact values: write the one that matters beside it.
 * The curve goes from [min] to [max], the highest value by default. [now] turns the last one red.
 */
@Composable
fun DotCurve(
    values: List<Float>,
    description: String,
    modifier: Modifier = Modifier,
    min: Float = 0f,
    max: Float? = null,
    rows: Int = 9,
    now: Boolean = false,
) {
    if (values.isEmpty()) return
    val colors = Diode.colors
    val target = remember(values, min, max, rows, now, colors) {
        val under = lerp(colors.control, colors.dotDim, 0.6f)
        curveTops(values, min, max, rows).flatMapIndexed { x, top ->
            val lit = if (now && x == values.lastIndex) colors.signal else colors.text
            List(rows) { y -> if (y == top) lit else if (y < top) under else colors.control }
        }
    }
    var from by remember { mutableStateOf(target) }
    var to by remember { mutableStateOf(target) }
    val progress = remember { Animatable(1f) }
    LaunchedEffect(target) {
        if (target == to) return@LaunchedEffect
        // Another number of dots has nothing to change from.
        from = if (to.size == target.size) to else target
        progress.snapTo(0f)
        to = target
        progress.animateTo(1f, tween(600, easing = FastOutSlowInEasing))
    }
    Canvas(modifier.fillMaxWidth().aspectRatio(values.size.toFloat() / rows).clearAndSetSemantics { contentDescription = description }) {
        val step = size.width / (to.size / rows).coerceAtLeast(1)
        to.forEachIndexed { i, end ->
            // From left to right, the way time goes.
            val local = (progress.value * 1.5f - 0.5f * i / to.size).coerceIn(0f, 1f)
            val color: Color = lerp(from.getOrElse(i) { end }, end, local)
            drawCircle(color, step * 0.36f, Offset((i / rows + 0.5f) * step, size.height - (i % rows + 0.5f) * step))
        }
    }
}
