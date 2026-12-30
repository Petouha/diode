package com.petouha.diode.catalogue

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.petouha.diode.*
import java.time.LocalDate

@Composable
fun PickersPage() = DiodeScaffold {
    var volume by remember { mutableFloatStateOf(60f) }
    var brightness by remember { mutableFloatStateOf(3f) }
    var guests by remember { mutableIntStateOf(2) }
    var rounds by remember { mutableIntStateOf(4) }
    var city by remember { mutableStateOf<Int?>(null) }
    var notes by remember { mutableStateOf("") }
    DiodeText("Pickers", Diode.type.title)
    Section("Slider", "Set by feel, with the value beside it") {
        DiodeSlider("Volume", volume, { volume = it })
        DiodeText("${volume.toInt()}%", Diode.type.support, color = Diode.colors.textMuted)
        DiodeSlider("Brightness", brightness, { brightness = it }, range = 1f..5f)
        DiodeSlider("Balance", 30f, {}, enabled = false)
    }
    Section("Stepper", "A small exact number, which can be typed too") {
        DiodeStepper("Guests", guests, { guests = it }, range = 1..8)
        DiodeCard { DiodeStepperRow("Rounds", rounds, { rounds = it }, range = 1..12) }
    }
    Section("Select", "One choice in a longer list") {
        DiodeSelect("City", listOf("Lisbon", "Paris", "Seoul", "Tunis", "Vancouver", "Oslo", "Lima", "Kyoto"), city, { city = it }, placeholder = "Choose a city")
    }
    Section("Text area", "It grows with what is typed") {
        DiodeTextField("Notes", notes, { notes = it }, placeholder = "What to remember", lines = 3)
    }
}

@Composable
fun TimePage() = DiodeScaffold {
    // A fixed day: two screenshots can then be compared.
    val today = LocalDate.of(2026, 12, 17)
    var day by remember { mutableStateOf(today.plusDays(5)) }
    var left by remember { mutableIntStateOf(925) }
    var short by remember { mutableIntStateOf(5) }
    var running by remember { mutableStateOf(false) }
    var ending by remember { mutableStateOf(false) }
    DiodeText("Dates and time", Diode.type.title)
    Section("Pick a date", "Rehearsals stand out, today has a red dot") {
        DiodeMonth(day, { day = it }, marks = setOf(3, 10, 24).map(today::withDayOfMonth).toSet(), max = LocalDate.of(2027, 1, 15), today = today)
        DotLegend(listOf(DotTone.Dim to "Rehearsal", DotTone.Signal to "Today"))
        DiodeValue(day.toString())
    }
    Section("Countdown", "It follows the clock, even after a while in the background") {
        DiodeCountdown(1500, left, running, { left = it }, onEnd = { running = false })
        DiodeButton(if (running) "Pause" else "Start", { running = !running }, Modifier.fillMaxWidth(), Emphasis.Primary)
    }
    Section("Curve", "Since midnight, one column per hour") {
        DotCurve(listOf(9, 8, 8, 7, 7, 8, 10, 12, 14, 16, 17, 19, 20, 21, 21, 20, 19, 18).map { it.toFloat() }, "From 9° at midnight to 21° at 2 pm, 18° now", now = true)
    }
    Section("At zero", "A wave of light crosses the grid") {
        DiodeCountdown(5, short, ending, { short = it }, onEnd = { ending = false })
        DiodeButton("Start", { short = 5; ending = true })
    }
}

@Composable
fun PanelsPage() {
    val toast = rememberToast()
    var tab by remember { mutableIntStateOf(0) }
    var step by remember { mutableIntStateOf(0) }
    DiodeScaffold(
        bottomBar = { DiodeBottomBar { DiodeButton("Save the alarm", { toast.show("Alarm saved") }, Modifier.fillMaxWidth(), Emphasis.Primary) } },
        overlay = { DiodeToast(toast) },
    ) {
        DiodeText("Tabs, steps, toast", Diode.type.title)
        Section("Tabs", "Several views in the same place") {
            DiodeTabs(listOf("Today", "Week", "Off"), tab, { tab = it }) { shown ->
                when (shown) {
                    0 -> DiodeCard {
                        ValueRow("Morning run", "6:30") {}
                        ValueRow("Work", "7:45") {}
                    }
                    1 -> DiodeCard { ValueRow("Swimming", "Thu 18:00") {} }
                    else -> DiodeText("Every alarm is on.", Diode.type.support, color = Diode.colors.textMuted)
                }
            }
        }
        Section("Steps", "They slide, and the height follows") {
            DiodeSteps(step, { it }, { it }) { shown ->
                if (shown == 0) {
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        GlyphButton("☼", "Outside", { step = 1 }, Modifier.weight(1f))
                        GlyphButton("⌂", "At home", { step = 1 }, Modifier.weight(1f))
                    }
                } else {
                    DiodeText("Where it rings is saved.")
                    DiodeButton("Back", { step = 0 })
                }
            }
        }
        Section("Toast", "It leaves by itself") {
            DiodeDangerButton("Remove the alarm", { toast.show("Morning run removed", "Undo") { toast.show("Morning run is back") } })
        }
    }
}
