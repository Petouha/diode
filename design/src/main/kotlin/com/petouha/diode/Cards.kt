package com.petouha.diode

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** True inside a sheet: it already has the color of the plates, which then take the next one up. */
internal val LocalInSheet = staticCompositionLocalOf { false }

@Composable
internal fun plateColor(): Color = if (LocalInSheet.current) Diode.colors.control else Diode.colors.card

/** Segmented list: each row is its own plate, only the ends of the group have large corners. */
@Composable
fun DiodeCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Column(
        modifier.fillMaxWidth().clip(DiodeShapes.card),
        verticalArrangement = Arrangement.spacedBy(DiodeSpace.rowGap),
        content = content,
    )
}

@Composable
internal fun PressableRow(onClick: (() -> Unit)?, minHeight: Dp, content: @Composable RowScope.() -> Unit) {
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    val focused by source.collectIsFocusedAsState()
    val pressedColor = if (LocalInSheet.current) Diode.colors.card else Diode.colors.control
    val click = if (onClick == null) Modifier else Modifier.clickable(source, null, role = Role.Button, onClick = onClick)
    Row(
        Modifier
            .fillMaxWidth()
            .clip(DiodeShapes.inner)
            .background(if (pressed || focused) pressedColor else plateColor())
            .then(click)
            .heightIn(min = minHeight)
            .padding(horizontal = DiodeSpace.insideCard, vertical = 10.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
        content = content,
    )
}

/**
 * Header of a group: its name, its total, and a [note] under them.
 * [progress]: how full the group is, from 0 to 1. Null when it has no limit, so no meter.
 * Above 1, the meter and the note turn red: the note then has to say so in words.
 * [glyph]: its glyph, one character of [DotFont].
 */
@Composable
fun GroupHeader(
    name: String,
    value: String,
    note: String = "",
    progress: Float? = null,
    glyph: String? = null,
    onClick: () -> Unit,
) {
    val colors = Diode.colors
    PressableRow(onClick, minHeight = 60.dp) {
        if (glyph != null) DotText(glyph, Modifier.width(24.dp), maxPitch = 3.dp, spokenText = "")
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                DiodeText(name, Diode.type.heading, Modifier.weight(1f))
                DiodeValue(value, Diode.type.heading, alignment = Alignment.CenterEnd)
            }
            if (progress != null) SegmentMeter(progress)
            if (note.isNotEmpty()) {
                val over = progress != null && progress > 1f
                DiodeText(note, Diode.type.support, color = if (over) colors.signalText else colors.textMuted)
            }
        }
    }
}

/**
 * A name and its value: a date, a duration, a setting. Tap the row to change it, unless [onClick] is null: it can then only be read.
 * [muted]: the value steps back, when there is nothing to read.
 */
@Composable
fun ValueRow(name: String, value: String, note: String = "", muted: Boolean = false, onClick: (() -> Unit)?) {
    PressableRow(onClick, minHeight = 60.dp) {
        Column(Modifier.weight(1f)) {
            DiodeText(name)
            if (note.isNotEmpty()) DiodeText(note, Diode.type.support, color = Diode.colors.textMuted)
        }
        DiodeValue(value, color = if (muted) Diode.colors.textMuted else Diode.colors.text, alignment = Alignment.CenterEnd)
    }
}

/** “Add a row”, at the foot of a card. */
@Composable
fun AddRow(text: String, onClick: () -> Unit) {
    PressableRow(onClick, minHeight = 60.dp) {
        DiodeIcon(DiodeGlyph.Plus, size = 18.dp, color = Diode.colors.textMuted)
        DiodeText(text, color = Diode.colors.textMuted)
    }
}
