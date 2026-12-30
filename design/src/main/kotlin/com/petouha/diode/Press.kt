package com.petouha.diode

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.border
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.dp

/**
 * Under a finger, the control shrinks a little. With a keyboard, an outline shows where you are.
 * For controls you write yourself: give it the same [source] as the click.
 */
@Composable
fun Modifier.pressFeedback(source: MutableInteractionSource, shape: Shape): Modifier {
    val pressed by source.collectIsPressedAsState()
    val focused by source.collectIsFocusedAsState()
    val scale by animateFloatAsState(if (pressed) 0.96f else 1f, tween(140), label = "press")
    val scaled = graphicsLayer {
        scaleX = scale
        scaleY = scale
    }
    return if (focused) scaled.border(3.dp, Diode.colors.outline, shape) else scaled
}

/** The outline alone, for a control that has its own way of answering the finger. */
@Composable
internal fun Modifier.focusOutline(source: MutableInteractionSource, shape: Shape = DiodeShapes.round): Modifier {
    val focused by source.collectIsFocusedAsState()
    return if (focused) border(3.dp, Diode.colors.outline, shape) else this
}
