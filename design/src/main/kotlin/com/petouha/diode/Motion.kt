package com.petouha.diode

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.ContentTransform
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.dp

/** How Diode moves. When the phone turns animations off, Compose skips them all. */
object DiodeMotion {
    /** Starts fast, settles gently: the screen responds from the very first moment. */
    val Out = CubicBezierEasing(0.23f, 1f, 0.32f, 1f)

    /** A control changes state. */
    const val STATE = 140

    /** A sheet changes step, a value changes. */
    const val STEP = 220

    /** The screen changes. */
    const val PAGE = 280

    // The old one fades much faster than the new one arrives: two overlapping texts cannot be read.
    private const val LEAVE = 90

    /** Going forward comes from the right, going back comes from the left. */
    fun sideways(forward: Boolean, duration: Int = PAGE): ContentTransform {
        val from = if (forward) 1 else -1
        return (fadeIn(tween(duration, easing = Out)) + slideInHorizontally(tween(duration, easing = Out)) { from * it / 8 }) togetherWith
            (fadeOut(tween(LEAVE)) + slideOutHorizontally(tween(duration, easing = Out)) { -from * it / 8 })
    }

    /** A separate screen rises over the current one, then goes back down. */
    fun upwards(rising: Boolean): ContentTransform {
        val from = if (rising) 1 else -1
        return (fadeIn(tween(PAGE, easing = Out)) + slideInVertically(tween(PAGE, easing = Out)) { from * it / 12 }) togetherWith
            (fadeOut(tween(LEAVE)) + slideOutVertically(tween(PAGE, easing = Out)) { -from * it / 12 })
    }

    internal val value: ContentTransform
        get() = ContentTransform(
            fadeIn(tween(STEP, easing = Out)) + slideInVertically(tween(STEP, easing = Out)) { it / 3 },
            fadeOut(tween(LEAVE)),
            sizeTransform = SizeTransform(clip = false) { _, _ -> snap() },
        )

    internal fun step(forward: Boolean): ContentTransform {
        val slide = sideways(forward, STEP)
        return ContentTransform(
            slide.targetContentEnter,
            slide.initialContentExit,
            sizeTransform = SizeTransform(clip = false) { _, _ -> tween(STEP, easing = Out) },
        )
    }
}

/** A figure or a date that may change while you look at it: the new one takes the old one's place. */
@Composable
fun DiodeValue(
    text: String,
    style: TextStyle = Diode.type.body,
    modifier: Modifier = Modifier,
    color: Color = Diode.colors.text,
    maxLines: Int = Int.MAX_VALUE,
    alignment: Alignment = Alignment.CenterStart,
    shrinks: Boolean = false,
) {
    AnimatedContent(text, modifier, { DiodeMotion.value }, alignment, label = "value") { DiodeText(it, style, color = color, maxLines = maxLines, shrinks = shrinks) }
}

/**
 * The steps of a sheet, sliding from one to the next while its height changes.
 * [key] tells steps apart: as long as it stays the same, the content updates in place.
 */
@Composable
fun <T> DiodeSteps(step: T, key: (T) -> Any?, depth: (T) -> Int, content: @Composable ColumnScope.(T) -> Unit) {
    AnimatedContent(
        step,
        Modifier.fillMaxWidth(),
        { DiodeMotion.step(depth(targetState) >= depth(initialState)) },
        label = "steps",
        contentKey = key,
    ) { shown ->
        Column(Modifier.fillMaxWidth(), Arrangement.spacedBy(18.dp)) { content(shown) }
    }
}
