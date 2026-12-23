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
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.abs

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
private fun PressableRow(onClick: (() -> Unit)?, minHeight: Dp, content: @Composable RowScope.() -> Unit) {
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
 * Header of a group. [limit] at zero: no envelope, so no meter and nothing left to report.
 * [glyph]: its glyph, one character of [DotFont].
 * To change the wording under the meter, define `diode_left` and `diode_over` in the app's own strings.
 */
@Composable
fun GroupHeader(name: String, used: Long, limit: Long, glyph: String? = null, onClick: () -> Unit) {
    val colors = Diode.colors
    val left = limit - used
    PressableRow(onClick, minHeight = 60.dp) {
        if (glyph != null) DotText(glyph, Modifier.width(24.dp), maxPitch = 3.dp, spokenText = "")
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                DiodeText(name, Diode.type.heading, Modifier.weight(1f))
                DiodeValue(Money.format(used), Diode.type.heading, alignment = Alignment.CenterEnd)
            }
            if (limit > 0) {
                SegmentMeter(used, limit)
                DiodeText(
                    stringResource(
                        if (left >= 0) R.string.diode_left else R.string.diode_over,
                        Money.format(abs(left)),
                        Money.format(limit),
                    ),
                    Diode.type.support,
                    color = if (left >= 0) colors.textMuted else colors.signalText,
                )
            }
        }
    }
}

/** An expense row. [amount] null: nothing has been entered yet this month. */
@Composable
fun LineRow(name: String, amount: Long?, onClick: () -> Unit) {
    PressableRow(onClick, minHeight = 60.dp) {
        DiodeText(name, modifier = Modifier.weight(1f))
        DiodeText(
            amount?.let(Money::format) ?: stringResource(R.string.diode_to_fill),
            color = if (amount == null) Diode.colors.textMuted else Diode.colors.text,
        )
    }
}

/**
 * A name and its value: a date, an amount, a transfer. Tap the row to change it.
 * [muted]: the value steps back, when there is nothing to read.
 */
@Composable
fun ValueRow(name: String, value: String, note: String = "", muted: Boolean = false, onClick: () -> Unit) {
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

/** A title, a detail, an amount: savings. */
@Composable
fun SummaryRow(name: String, note: String, amount: Long, onClick: () -> Unit) {
    PressableRow(onClick, minHeight = 60.dp) {
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            DiodeText(name, Diode.type.heading)
            DiodeText(note, Diode.type.support, color = Diode.colors.textMuted)
        }
        DiodeText(Money.format(amount), Diode.type.heading)
    }
}

/** A past entry, with a cross to delete it. */
@Composable
fun EntryRow(date: String, amount: Long, deleteLabel: String, onDelete: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().clip(DiodeShapes.inner).background(Diode.colors.card).heightIn(min = 52.dp).padding(start = DiodeSpace.insideCard, end = 6.dp),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        DiodeText(date, modifier = Modifier.weight(1f), color = Diode.colors.textMuted)
        DiodeText(Money.format(amount))
        DiodeIconButton(DiodeGlyph.Close, deleteLabel, onDelete, quiet = true)
    }
}
