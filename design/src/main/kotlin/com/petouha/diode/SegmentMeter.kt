package com.petouha.diode

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.roundToInt

/**
 * How full something is, in segments. [progress] goes from 0 to 1; above 1, the whole meter turns red.
 * Silent for a screen reader: the text beside it already says the figure.
 *
 * Based on SegmentMeter from nothing-os5-concepts, (c) 2026 Yehia Seyam, MIT license
 * (docs/licenses/nothing-os5-concepts-MIT.txt).
 */
@Composable
fun SegmentMeter(progress: Float, modifier: Modifier = Modifier, segments: Int = 10, height: Dp = 7.dp) {
    val colors = Diode.colors
    val over = progress > 1f
    // 0 divided by 0 is not a number, and would crash the drawing.
    val ratio = if (progress.isNaN()) 0f else progress.coerceIn(0f, 1f)
    val shown by animateFloatAsState(ratio, spring(Spring.DampingRatioNoBouncy, Spring.StiffnessLow), label = "meter")
    Canvas(modifier.fillMaxWidth().height(height).clearAndSetSemantics {}) {
        val gap = 4.dp.toPx()
        val width = (size.width - gap * (segments - 1)) / segments
        // Even a tiny share lights one segment.
        val lit = (shown * segments).roundToInt().coerceAtLeast(if (ratio > 0f) 1 else 0)
        repeat(segments) { i ->
            drawRoundRect(
                color = if (over) colors.signal else if (i < lit) colors.text else colors.control,
                topLeft = Offset(i * (width + gap), 0f),
                size = Size(width, size.height),
                cornerRadius = CornerRadius(size.height / 2f),
            )
        }
    }
}
