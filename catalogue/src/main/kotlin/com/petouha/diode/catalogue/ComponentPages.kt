package com.petouha.diode.catalogue

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.petouha.diode.*
import com.petouha.diode.money.*
import kotlinx.coroutines.delay

@Composable
fun Index(light: Boolean, onLight: (Boolean) -> Unit, onOpen: (Page) -> Unit) = DiodeScaffold {
    DiodeText("Diode", Diode.type.title)
    Page.entries.forEach { page -> DiodeButton(page.title, { onOpen(page) }, Modifier.fillMaxWidth()) }
    DiodeSwitchRow("Light theme", light, onLight)
}

@Composable
internal fun Section(title: String, note: String, content: @Composable () -> Unit) {
    Column(Modifier.padding(top = 8.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            DiodeText(title, Diode.type.heading)
            DiodeText(note, Diode.type.support, color = Diode.colors.textMuted)
        }
        content()
    }
}

@Composable
fun TilesPage() = DiodeScaffold {
    var silent by remember { mutableStateOf(true) }
    DiodeText("Tiles", Diode.type.title)
    TileGrid {
        FigureTile("Outside", "18°", "Light rain", now = true)
        Tile(TileSpan.Square, shape = DiodeShapes.round) { Dial(22, 31, "days", "9 days until January", figure = "9") }
        PillTile("9", "days until January")
        RoundTile(DiodeGlyph.Plus, "Add", RoundTone.Filled) {}
        RoundTile(DiodeGlyph.Minus, "Do not disturb", if (silent) RoundTone.Signal else RoundTone.Rest) { silent = !silent }
        Tile(TileSpan.Round, now = false) { DotText("↑", maxPitch = 4.dp, spokenText = "Sent") }
        RoundTile(DiodeGlyph.Undo, "Undo") {}
        Tile(TileSpan.Pill) { DotText("Gate B12") }
    }
}

@Composable
fun MeasuresPage() = DiodeScaffold {
    DiodeText("Measures", Diode.type.title)
    Section("Dots", "The figure of the screen in large, labels in small") {
        DotText("72%", maxPitch = 9.dp)
        DotText("22 December")
    }
    Section("A figure that changes", "Only the dots that change are animated") {
        var later by remember { mutableStateOf(false) }
        val time = if (later) "14:05" else "14:00"
        DotText(time, maxPitch = 6.dp)
        DiodeValue(time)
        DiodeButton("Five minutes later", { later = !later })
    }
    Section("Dot grid", "A charge, a storage with its four states, then one past its total") {
        DotGrid(listOf(DotPart(DotTone.Unlit, 28)), total = 100, description = "72% charged")
        DotGrid(
            listOf(DotPart(DotTone.Unlit, 71), DotPart(DotTone.Signal, 3), DotPart(DotTone.Dim, 14)),
            total = 128,
            description = "40 GB free out of 128",
        )
        DotLegend(listOf(DotTone.Lit to "Free", DotTone.Dim to "System", DotTone.Signal to "Downloading", DotTone.Unlit to "Used"))
        DotGrid(listOf(DotPart(DotTone.Unlit, 130)), total = 128, description = "2 GB too many")
    }
    Section("Dial", "Hours, seconds, tracks: whatever comes in steps") {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Dial(14, 24, "hour", "Hour 14 of 24", Modifier.weight(1f).aspectRatio(1f))
            Dial(35, 60, "sec", "25 seconds left", Modifier.weight(1f).aspectRatio(1f), figure = "25")
            Dial(4, 11, "of 11", "Track 4 of 11", Modifier.weight(1f).aspectRatio(1f))
        }
    }
    Section("Calendar", "How far you walked each day, today on the 17th") {
        var day by remember { mutableStateOf<Int?>(11) }
        val walked = listOf(2, 0, 5, 12, 3, 0, 8, 4, 0, 1, 6, 14, 0, 3, 7, 2, 5)
        DiodeCalendar(
            List(30) { i ->
                val km = walked.getOrNull(i)
                val tone = when {
                    km == null || km == 0 -> null
                    km < 4 -> DotTone.Unlit
                    km < 8 -> DotTone.Dim
                    else -> DotTone.Lit
                }
                CalendarDay("${i + 1}", "Day ${i + 1}, ${km?.let { "$it km" } ?: "to come"}", tone, now = i == 16, enabled = km != null)
            },
            lead = 1,
            week = listOf("M", "T", "W", "T", "F", "S", "S"),
            selected = day,
            onSelect = { day = it },
        )
        DotLegend(listOf(DotTone.Unlit to "Under 4 km", DotTone.Dim to "Under 8 km", DotTone.Lit to "8 km or more", DotTone.Signal to "Today"))
    }
    Section("Groups", "A meter only when there is a limit") {
        DiodeCard {
            GroupHeader("Photos", "48 GB", "16 GB left of 64 GB", progress = 0.75f, glyph = "◈") {}
            GroupHeader("Mobile data", "11 GB", "1 GB over the 10 GB limit", progress = 1.1f) {}
            GroupHeader("Steps", "8,240") {}
        }
    }
}

@Composable
fun ControlsPage() = DiodeScaffold {
    var period by remember { mutableIntStateOf(1) }
    var end by remember { mutableIntStateOf(1) }
    var weekdays by remember { mutableStateOf(true) }
    DiodeText("Controls", Diode.type.title)
    Section("Buttons", "Only one filled button per context") {
        DiodeButton("Start the timer", {}, Modifier.fillMaxWidth(), Emphasis.Primary)
        DiodeButton("New alarm", {}, Modifier.fillMaxWidth())
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            DiodeButton("Cancel", {}, Modifier.weight(1f), Emphasis.Quiet)
            DiodeDangerButton("Remove", {}, Modifier.weight(1f))
        }
        DiodeButton("Save", {}, Modifier.fillMaxWidth(), Emphasis.Primary, enabled = false)
        // Only once pressed: CI waits for a still image before it takes the screenshot.
        var saving by remember { mutableStateOf(false) }
        LaunchedEffect(saving) { if (saving) { delay(2000); saving = false } }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            DiodeButton("Small", {}, size = ButtonSize.Small)
            DiodeIconButton(DiodeGlyph.Edit, "Edit", {}, small = true)
            DiodeButton("Save", { saving = true }, Modifier.weight(1f), size = ButtonSize.Large, busy = saving)
        }
    }
    Section("Choosing", "Words, or ideas that have an icon") {
        SegmentedControl(listOf("Week", "Month", "Year"), period, { period = it })
        RoundChoice(
            listOf(
                RoundOption(DiodeGlyph.Repeat, "Every day"),
                RoundOption(DiodeGlyph.Check, "Only once"),
                RoundOption(DiodeGlyph.ArrowRight, "Next days"),
            ),
            end,
            { end = it },
        )
    }
    Section("Switch", "It acts right away") {
        DiodeSwitchRow("Repeat on weekdays", weekdays, { weekdays = it })
        DiodeSwitchRow("Vibrate only", !weekdays, { weekdays = !it })
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun InputsPage() = DiodeScaffold {
    var name by remember { mutableStateOf("") }
    var pick by remember { mutableStateOf("Kitchen") }
    var typed by remember { mutableStateOf("42.5") }
    var checked by remember { mutableStateOf(setOf("Passport")) }
    DiodeText("Inputs", Diode.type.title)
    Section("Field", "A name, a search, a short text") {
        DiodeTextField("Alarm name", name, { name = it }, placeholder = "Morning run", error = "Give the alarm a name.".takeIf { name.isBlank() })
    }
    Section("Chips and checkboxes", "Pick a row, prepare a list") {
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("Kitchen", "Bedroom", "Office", "Garden").forEach { DiodeChip(it, it == pick, { pick = it }) }
        }
        DiodeCard {
            fun toggle(label: String) = { on: Boolean -> checked = if (on) checked + label else checked - label }
            DiodeCheckRow("Passport", "Passport" in checked, toggle("Passport"))
            DiodeCheckRow("Charger", "Charger" in checked, toggle("Charger"), trailing = "USB-C")
            DiodeCheckRow("Socks", "Socks" in checked, toggle("Socks"), trailing = "4 pairs", onTrailingClick = {})
        }
        DiodeCard {
            ValueRow("Departure", "December 21") {}
            ValueRow("Seat", "14A", "Window") {}
            ValueRow("Gate", "Not known yet", muted = true) {}
        }
    }
    Section("Amount keypad", "In the money module. A long press on erase clears everything") {
        DiodeText(Money.withSymbol(typed.ifEmpty { "0" }), Diode.type.display)
        AmountKeypad({ typed = typeAmount(typed, it) }, { typed = "" })
    }
}
