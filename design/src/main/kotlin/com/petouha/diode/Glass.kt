package com.petouha.diode

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.runtime.Composable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.dp
import dev.chrisbanes.haze.HazeState
import dev.chrisbanes.haze.HazeStyle
import dev.chrisbanes.haze.HazeTint
import dev.chrisbanes.haze.hazeEffect

internal val LocalGlassSource = staticCompositionLocalOf<HazeState?> { null }

/**
 * Frosted glass, reserved for what floats above scrolling content.
 * Outside a [DiodeScaffold] there is nothing to blur: the surface turns opaque.
 */
@Composable
internal fun Modifier.glass(shape: Shape): Modifier {
    val colors = Diode.colors
    val source = LocalGlassSource.current
    val base = clip(shape)
    val filled = if (source == null) {
        base.background(colors.card)
    } else {
        base.hazeEffect(
            state = source,
            style = HazeStyle(
                backgroundColor = colors.page,
                tints = listOf(HazeTint(colors.card.copy(alpha = 0.78f))),
                blurRadius = 28.dp,
                noiseFactor = 0.04f,
            ),
        )
    }
    return filled.border(1.dp, colors.text.copy(alpha = 0.10f), shape)
}
