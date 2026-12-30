package com.petouha.diode

import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.unit.dp
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.YearMonth
import java.time.format.DateTimeFormatter
import java.time.format.TextStyle
import java.time.temporal.WeekFields

/** How many places stay empty before the first of the month, when weeks begin on [start]. */
internal fun YearMonth.lead(start: DayOfWeek): Int = (atDay(1).dayOfWeek.value - start.value + 7) % 7

/**
 * Picks a date: a month at a time, one round per day. Today has a red dot, and the [marks] stand out:
 * say what they stand for, near the calendar. Days before [min] or after [max] cannot be chosen, and the arrows stop there.
 * The names of days and months, and the first day of the week, are those of the language of the app.
 * To show how much each day weighs, over any period, use [DiodeCalendar].
 */
@Composable
fun DiodeMonth(
    value: LocalDate?,
    onPick: (LocalDate) -> Unit,
    modifier: Modifier = Modifier,
    marks: Set<LocalDate> = emptySet(),
    min: LocalDate? = null,
    max: LocalDate? = null,
    today: LocalDate = LocalDate.now(),
) {
    val locale = LocalConfiguration.current.locales[0]
    val start = WeekFields.of(locale).firstDayOfWeek
    // Another date chosen elsewhere shows its own month.
    var month by rememberSaveable(value) { mutableStateOf(YearMonth.from(value ?: today)) }
    val marked = stringResource(R.string.diode_marked)
    val spoken = DateTimeFormatter.ofPattern("EEEE d MMMM", locale)
    Column(modifier.fillMaxWidth(), Arrangement.spacedBy(8.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            val full = month.format(DateTimeFormatter.ofPattern("LLLL yyyy", locale))
            val short = month.format(DateTimeFormatter.ofPattern("LLL yyyy", locale))
            Box(
                Modifier.weight(1f).padding(start = 6.dp).clearAndSetSemantics {
                    contentDescription = full
                    liveRegion = LiveRegionMode.Polite
                },
            ) {
                // Another alphabet has no dots, and would leave a blank.
                if (DotFont.supports(short)) DotText(short) else DiodeText(full)
            }
            DiodeIconButton(
                DiodeGlyph.ChevronLeft, stringResource(R.string.diode_previous_month), { month = month.minusMonths(1) },
                quiet = true, enabled = min == null || month > YearMonth.from(min),
            )
            DiodeIconButton(
                DiodeGlyph.ChevronRight, stringResource(R.string.diode_next_month), { month = month.plusMonths(1) },
                quiet = true, enabled = max == null || month < YearMonth.from(max),
            )
        }
        AnimatedContent(month, transitionSpec = { DiodeMotion.step(targetState >= initialState) }, label = "month") { shown ->
            DiodeCalendar(
                List(shown.lengthOfMonth()) { i ->
                    val day = shown.atDay(i + 1)
                    val open = (min == null || day >= min) && (max == null || day <= max)
                    val tone = if (!open) null else if (day in marks) DotTone.Dim else DotTone.Unlit
                    CalendarDay("${i + 1}", day.format(spoken) + if (day in marks) ", $marked" else "", tone, now = day == today, enabled = open)
                },
                lead = shown.lead(start),
                week = List(7) { start.plus(it.toLong()).getDisplayName(TextStyle.NARROW_STANDALONE, locale) },
                selected = value?.takeIf { YearMonth.from(it) == shown }?.let { it.dayOfMonth - 1 },
                onSelect = { onPick(shown.atDay(it + 1)) },
            )
        }
    }
}
