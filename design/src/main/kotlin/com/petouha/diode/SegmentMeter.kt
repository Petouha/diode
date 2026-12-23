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
 * Segmented meter of an envelope. Silent for a screen reader: the envelope's text
 * already says how much is left.
 *
 * Based on SegmentMeter from nothing-os5-concepts, (c) 2026 Yehia Seyam, MIT license
 * (docs/licenses/nothing-os5-concepts-MIT.txt).
 */
@Composable
fun SegmentMeter(used: Long, limit: Long, modifier: Modifier = Modifier, segments: Int = 10, height: Dp = 7.dp) {
    val colors = Diode.colors
    val over = used > limit
    val ratio = if (limit <= 0) 0f else (used.toFloat() / limit).coerceIn(0f, 1f)
    val shown by animateFloatAsState(ratio, spring(Spring.DampingRatioNoBouncy, Spring.StiffnessLow), label = "meter")
    Canvas(modifier.fillMaxWidth().height(height).clearAndSetSemantics {}) {
        val gap = 4.dp.toPx()
        val width = (size.width - gap * (segments - 1)) / segments
        // Even a tiny expense lights one segment.
        val lit = (shown * segments).roundToInt().coerceAtLeast(if (used > 0) 1 else 0)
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
