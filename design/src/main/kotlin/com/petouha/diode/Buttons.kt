package com.petouha.diode

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectable
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp

/** How much the action weighs. See “Buttons” in docs/design-system.md. */
enum class Emphasis {
    /** What the user came here to do. At most one per context. */
    Primary,

    /** The other actions in the context. */
    Secondary,

    /** Cancel, start over: limited reach. A plain outline. */
    Quiet,
}

@Composable
private fun ButtonSurface(
    onClick: () -> Unit,
    background: Color,
    outlined: Boolean,
    modifier: Modifier,
    enabled: Boolean,
    content: @Composable RowScope.() -> Unit,
) {
    val source = remember { MutableInteractionSource() }
    val shape = DiodeShapes.round
    Row(
        modifier
            .pressFeedback(source, shape)
            .heightIn(min = 52.dp)
            .alpha(if (enabled) 1f else 0.4f)
            .clip(shape)
            .background(background)
            .then(if (outlined) Modifier.border(1.5.dp, Diode.colors.control, shape) else Modifier)
            .clickable(source, indication = null, enabled = enabled, role = Role.Button, onClick = onClick)
            .padding(horizontal = 24.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally),
        verticalAlignment = Alignment.CenterVertically,
        content = content,
    )
}

@Composable
fun DiodeButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    emphasis: Emphasis = Emphasis.Secondary,
    enabled: Boolean = true,
    glyph: DiodeGlyph? = null,
) {
    val colors = Diode.colors
    val background = when (emphasis) {
        Emphasis.Primary -> colors.filled
        Emphasis.Secondary -> colors.control
        Emphasis.Quiet -> Color.Transparent
    }
    val content = if (emphasis == Emphasis.Primary) colors.onFilled else colors.text
    ButtonSurface(onClick, background, outlined = emphasis == Emphasis.Quiet, modifier, enabled) {
        if (glyph != null) DiodeIcon(glyph, size = 20.dp, color = content)
        val style = if (emphasis == Emphasis.Quiet) Diode.type.body else Diode.type.heading
        DiodeText(text, style, color = content, align = TextAlign.Center)
    }
}

/** Delete or remove. No [Emphasis]: a destructive action never draws the eye. */
@Composable
fun DiodeDangerButton(text: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    ButtonSurface(onClick, Color.Transparent, outlined = true, modifier, enabled = true) {
        DiodeText(text, color = Diode.colors.signalText, align = TextAlign.Center)
    }
}

@Composable
fun DiodeIconButton(
    glyph: DiodeGlyph,
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    quiet: Boolean = false,
) {
    val colors = Diode.colors
    val source = remember { MutableInteractionSource() }
    val shape = DiodeShapes.round
    Box(
        modifier
            .pressFeedback(source, shape)
            .size(DiodeSpace.touch)
            .clip(shape)
            .background(if (quiet) Color.Transparent else colors.control)
            .clickable(source, indication = null, role = Role.Button, onClick = onClick)
            .semantics { contentDescription = label },
        contentAlignment = Alignment.Center,
    ) {
        DiodeIcon(glyph, color = if (quiet) colors.textMuted else colors.text)
    }
}

/** A choice with its own dot glyph, meant to sit two to a row in a sheet. */
@Composable
fun GlyphButton(glyph: String, text: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    val source = remember { MutableInteractionSource() }
    Column(
        modifier
            .pressFeedback(source, DiodeShapes.card)
            .heightIn(min = 108.dp)
            .clip(DiodeShapes.card)
            .background(Diode.colors.control)
            .clickable(source, indication = null, role = Role.Button, onClick = onClick)
            .padding(16.dp),
        verticalArrangement = Arrangement.SpaceBetween,
    ) {
        DotText(glyph, maxPitch = 4.dp, spokenText = "")
        DiodeText(text)
    }
}

/** One choice among several, all visible at once. */
@Composable
fun DiodeChip(text: String, selected: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier) {
    val colors = Diode.colors
    val background by animateColorAsState(if (selected) colors.filled else colors.control, tween(DiodeMotion.STATE), label = "chip")
    val source = remember { MutableInteractionSource() }
    val shape = DiodeShapes.round
    Box(
        modifier
            .pressFeedback(source, shape)
            .heightIn(min = DiodeSpace.touch)
            .clip(shape)
            .background(background)
            .selectable(selected, source, indication = null, role = Role.RadioButton, onClick = onClick)
            .padding(horizontal = 18.dp, vertical = 12.dp),
        contentAlignment = Alignment.Center,
    ) {
        DiodeText(text, color = if (selected) colors.onFilled else colors.text)
    }
}
