package com.petouha.diode

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.focusable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsDraggedAsState
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import kotlin.math.floor
import kotlin.math.roundToInt

private const val DOTS = 25
private val Thumb = 28.dp

/** The value a slider can stop on that is nearest to [value]. With a [step] of 0, all of them are. */
internal fun nearestStep(value: Float, range: ClosedFloatingPointRange<Float>, step: Float): Float {
    if (value.isNaN()) return range.start
    if (step <= 0f) return value.coerceIn(range)
    val last = floor((range.endInclusive - range.start) / step + 0.001f)
    return (range.start + ((value - range.start) / step).roundToInt().toFloat().coerceIn(0f, last) * step).coerceIn(range)
}

/**
 * Sets a value by feel, on a row of dots lit up to the thumb. Always write the value beside it: the dots do not say it.
 * [label]: what a screen reader calls it. [step]: the gap between two values, 0 for none.
 * For an exact number, use [DiodeStepper].
 */
@Composable
fun DiodeSlider(
    label: String,
    value: Float,
    onValueChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
    range: ClosedFloatingPointRange<Float> = 0f..100f,
    step: Float = 1f,
    enabled: Boolean = true,
) {
    val colors = Diode.colors
    val haptic = LocalHapticFeedback.current
    val source = remember { MutableInteractionSource() }
    val dragged by source.collectIsDraggedAsState()
    val thumb by animateFloatAsState(if (dragged) 0.86f else 1f, tween(DiodeMotion.STATE), label = "thumb")
    val rightToLeft = LocalLayoutDirection.current == LayoutDirection.Rtl
    val half = with(LocalDensity.current) { Thumb.toPx() / 2 }
    var width by remember { mutableIntStateOf(0) }
    var finger by remember { mutableFloatStateOf(0f) }
    val span = range.endInclusive - range.start
    val current = nearestStep(value, range, step)
    // A drag outlives the composition that started it.
    val set by rememberUpdatedState { wanted: Float ->
        val next = nearestStep(wanted, range, step)
        if (next != current) {
            // More values than dots: each one would tick, and the phone would buzz.
            if (step > 0f && span / step <= DOTS) haptic.performHapticFeedback(HapticFeedbackType.SegmentTick)
            onValueChange(next)
        }
    }
    val setAt by rememberUpdatedState { x: Float ->
        val share = ((x - half) / (width - 2 * half).coerceAtLeast(1f)).coerceIn(0f, 1f)
        set(range.start + span * if (rightToLeft) 1f - share else share)
    }
    Canvas(
        modifier
            .fillMaxWidth()
            .height(DiodeSpace.touch)
            .alpha(if (enabled) 1f else 0.4f)
            .onSizeChanged { width = it.width }
            .semantics {
                contentDescription = label
                progressBarRangeInfo = ProgressBarRangeInfo(current, range)
                if (enabled) setProgress { set(it); true } else disabled()
            }
            .onKeyEvent { event ->
                val by = when (event.key) {
                    Key.DirectionRight -> if (rightToLeft) -1 else 1
                    Key.DirectionLeft -> if (rightToLeft) 1 else -1
                    else -> return@onKeyEvent false
                }
                if (enabled && event.type == KeyEventType.KeyDown) set(current + by * if (step > 0f) step else span / DOTS)
                true
            }
            .focusOutline(source)
            .focusable(enabled, source)
            .pointerInput(enabled) { if (enabled) detectTapGestures { setAt(it.x) } }
            .draggable(
                rememberDraggableState { by ->
                    finger += by
                    setAt(finger)
                },
                Orientation.Horizontal,
                enabled,
                source,
                onDragStarted = {
                    finger = it.x
                    setAt(finger)
                },
            ),
    ) {
        val share = if (span > 0f) (current - range.start) / span else 0f
        fun at(share: Float) = Offset(half + (size.width - 2 * half) * if (rightToLeft) 1f - share else share, center.y)
        repeat(DOTS) { i ->
            val place = i / (DOTS - 1f)
            drawCircle(if (place <= share) colors.text else colors.outline.copy(alpha = 0.5f), 3.dp.toPx(), at(place))
        }
        drawCircle(colors.filled, half * thumb, at(share))
    }
}
