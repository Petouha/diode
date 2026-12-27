package com.petouha.diode

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.roundToInt

private const val WIDE = 3
private const val HIGH = 14
private val Pitch = 11.dp
private val LabelPitch = 1.5.dp

/**
 * One period among others: a month, a day, a ride.
 * [share]: its height, from 0 to 1, where 1 is the highest of them all.
 * [label]: three or four letters. [caption]: a second line, for what several columns share, like a year.
 * [over]: it went past its limit, and turns red, with a "!" before its label for whoever does not see red.
 * [description] and the text next to the columns have to say so in words.
 * [description]: what a screen reader says.
 */
data class DotColumn(val label: String, val share: Float, val description: String, val caption: String = "", val over: Boolean = false)

/** How many of a column's [dots] are lit. Something, however small, always gets one. */
fun columnDots(share: Float, dots: Int = WIDE * HIGH): Int = if (share <= 0f) 0 else (share * dots).roundToInt().coerceIn(1, dots)

/**
 * Periods side by side, to compare them and pick one. They go from the oldest to the latest, and
 * scroll when there are too many. It opens on the [selected] one.
 */
@Composable
fun DotColumns(
    columns: List<DotColumn>,
    selected: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    sidePadding: Dp = 12.dp,
) {
    val captioned = columns.any { it.caption.isNotEmpty() }
    LazyRow(
        modifier.fillMaxWidth().selectableGroup(),
        rememberLazyListState(selected.coerceAtLeast(0)),
        PaddingValues(horizontal = sidePadding),
    ) {
        itemsIndexed(columns) { i, column -> OneColumn(column, i == selected, captioned) { onSelect(i) } }
    }
}

@Composable
private fun OneColumn(column: DotColumn, selected: Boolean, captioned: Boolean, onClick: () -> Unit) {
    val colors = Diode.colors
    val share by animateFloatAsState(column.share, tween(DiodeMotion.STEP, easing = DiodeMotion.Out), label = "height")
    val lit by animateColorAsState(
        when {
            column.over -> if (selected) colors.signal else colors.signal.copy(alpha = 0.6f)
            selected -> colors.text
            else -> colors.dotDim
        },
        tween(DiodeMotion.STATE),
        label = "column",
    )
    val source = remember { MutableInteractionSource() }
    Column(
        Modifier
            .width(DiodeSpace.touch)
            .pressFeedback(source, DiodeShapes.inner)
            .selectable(selected, source, indication = null, role = Role.RadioButton, onClick = onClick)
            .semantics { contentDescription = column.description },
        verticalArrangement = Arrangement.spacedBy(6.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Canvas(Modifier.size(Pitch * WIDE, Pitch * HIGH)) {
            val step = size.width / WIDE
            val on = columnDots(share)
            repeat(WIDE * HIGH) { n ->
                // From the bottom up, like something that fills.
                val center = Offset((n % WIDE + 0.5f) * step, size.height - (n / WIDE + 0.5f) * step)
                drawCircle(if (n < on) lit else colors.control, step * 0.4f, center)
            }
        }
        Label((if (column.over) "!" else "") + column.label, if (selected) colors.text else colors.textMuted)
        if (captioned) Label(column.caption, colors.textMuted)
    }
}

/** An accent makes a label taller: it has to grow upwards, or its letters would sit lower than their neighbors. */
@Composable
private fun Label(text: String, color: Color) = Box(Modifier.height(LabelPitch * (DotFont.ROWS + 2)), Alignment.BottomCenter) {
    when {
        text.isEmpty() -> Unit
        DotFont.supports(text) -> DotText(text, maxPitch = LabelPitch, color = color, spokenText = "")
        // An emoji or another alphabet has no dots, and would leave a blank.
        else -> DiodeText(text, Diode.type.support.copy(fontSize = 10.sp, lineHeight = 12.sp), Modifier.clearAndSetSemantics {}, color, maxLines = 1)
    }
}
