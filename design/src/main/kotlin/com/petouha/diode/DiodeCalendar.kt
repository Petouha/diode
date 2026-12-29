package com.petouha.diode

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.selection.selectable
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

private const val WEEK = 7

/**
 * One day of a [DiodeCalendar].
 * [label]: its number. [description]: what a screen reader says, with what the [tone] shows.
 * [tone]: how much its round stands out, or null for none. [now]: today, with a red dot.
 * [enabled]: false for a day there is nothing to say about yet.
 */
data class CalendarDay(
    val label: String,
    val description: String,
    val tone: DotTone? = null,
    val now: Boolean = false,
    val enabled: Boolean = true,
)

/**
 * Days in rows of seven, one round each. The [days] can start and end on any date: [lead] is how many
 * places stay empty before the first one. [week]: the seven names above, one letter each.
 */
@Composable
fun DiodeCalendar(
    days: List<CalendarDay>,
    lead: Int,
    week: List<String>,
    selected: Int?,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    require(week.size == WEEK && lead in 0 until WEEK) { "A week has seven days" }
    Column(modifier.fillMaxWidth()) {
        // Each day says its own name.
        Row(Modifier.padding(bottom = 6.dp).clearAndSetSemantics {}) {
            week.forEach { Box(Modifier.weight(1f), Alignment.Center) { DiodeText(it, Diode.type.support, color = Diode.colors.textMuted) } }
        }
        calendarRows(days.size, lead).forEach { row ->
            Row {
                row.forEach { at ->
                    if (at == null) Spacer(Modifier.weight(1f)) else Day(days[at], at == selected, Modifier.weight(1f)) { onSelect(at) }
                }
            }
        }
    }
}

/** Which day goes where, in full rows: null is an empty place. */
internal fun calendarRows(days: Int, lead: Int): List<List<Int?>> =
    (List<Int?>(lead) { null } + List(days) { it }).chunked(WEEK).map { it + List(WEEK - it.size) { null } }

@Composable
private fun Day(day: CalendarDay, selected: Boolean, modifier: Modifier, onClick: () -> Unit) {
    val colors = Diode.colors
    val round by animateColorAsState(day.tone?.let(colors::dot) ?: colors.text.copy(alpha = 0f), tween(DiodeMotion.STATE), label = "round")
    val ring by animateFloatAsState(if (selected) 1f else 0f, tween(DiodeMotion.STATE), label = "ring")
    val number = when {
        !day.enabled -> colors.textMuted
        day.tone == DotTone.Lit -> colors.onFilled
        day.tone == DotTone.Signal -> colors.onSignal
        else -> colors.text
    }
    val source = remember { MutableInteractionSource() }
    Box(
        modifier
            .aspectRatio(1f)
            .pressFeedback(source, DiodeShapes.round)
            .selectable(selected, source, indication = null, enabled = day.enabled, role = Role.Button, onClick = onClick)
            .semantics { contentDescription = day.description }
            .drawBehind {
                // The ring goes around the round, whose own look has to stay readable.
                drawCircle(round, size.minDimension / 2 - 4.dp.toPx())
                if (ring > 0f) drawCircle(colors.text.copy(alpha = ring), size.minDimension / 2 - 1.dp.toPx(), style = Stroke(2.dp.toPx()))
                if (day.now) drawCircle(colors.signal, 3.dp.toPx(), Offset(center.x, size.height - 9.dp.toPx()))
            },
        Alignment.Center,
    ) {
        DiodeText(day.label, Diode.type.support, Modifier.clearAndSetSemantics {}, number)
    }
}
