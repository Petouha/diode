package com.petouha.diode.catalogue

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.petouha.diode.*

@Composable
fun Index(light: Boolean, onLight: (Boolean) -> Unit, onOpen: (Page) -> Unit) = DiodeScaffold {
    DiodeText("Diode", Diode.type.title)
    Page.entries.forEach { page -> DiodeButton(page.title, { onOpen(page) }, Modifier.fillMaxWidth()) }
    DiodeSwitchRow("Light theme", light, onLight)
}

@Composable
private fun Section(title: String, note: String, content: @Composable () -> Unit) {
    Column(Modifier.padding(top = 8.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            DiodeText(title, Diode.type.heading)
            DiodeText(note, Diode.type.support, color = Diode.colors.textMuted)
        }
        content()
    }
}

val monthLegend = listOf(
    DotTone.Free to "Free",
    DotTone.Reserved to "Reserved",
    DotTone.Latest to "Last added",
    DotTone.Spent to "Spent",
)

@Composable
fun TilesPage() = DiodeScaffold {
    var paused by remember { mutableStateOf(true) }
    DiodeText("Tiles", Diode.type.title)
    TileGrid {
        FigureTile("Today", Money.format(18_75), "Groceries", now = true)
        Tile(TileSpan.Square, shape = DiodeShapes.round) { MonthDial(22, 31, "days", "9 days until January", figure = "9") }
        PillTile("9", "days until January")
        RoundTile(DiodeGlyph.Plus, "Add", RoundTone.Filled) {}
        RoundTile(DiodeGlyph.Minus, "Pause spending", if (paused) RoundTone.Signal else RoundTone.Rest) { paused = !paused }
        Tile(TileSpan.Round, now = false) { DotText("↑", maxPitch = 4.dp, spokenText = "Sent") }
        RoundTile(DiodeGlyph.Undo, "Undo") {}
        Tile(TileSpan.Pill) { DotText("Rent paid") }
    }
}

@Composable
fun MeasuresPage() = DiodeScaffold {
    DiodeText("Measures", Diode.type.title)
    Section("Dots", "What is left in large, labels in small") {
        DotText(Money.digits(816_60), maxPitch = 9.dp)
        DotText("22 December")
    }
    Section("An amount that changes", "Only the dots that change are animated") {
        var spent by remember { mutableStateOf(false) }
        val left = if (spent) 1_385_50L else 1_400_00L
        DotText(Money.digits(left), maxPitch = 6.dp)
        DiodeValue(Money.format(left))
        DiodeButton("Spend ${Money.format(14_50)}", { spent = !spent })
    }
    Section("Budget grid", "A month under way, then one that went over") {
        DotGrid(
            listOf(DotPart(DotTone.Spent, 1_299_65), DotPart(DotTone.Latest, 18_75), DotPart(DotTone.Reserved, 265_00)),
            total = 2_400_00,
            description = "Budget under way",
        )
        DotLegend(monthLegend)
        DotGrid(listOf(DotPart(DotTone.Spent, 2_500_00)), total = 2_400_00, description = "Over budget")
    }
    Section("Envelopes", "A meter only when there is a limit") {
        DiodeCard {
            GroupHeader("Bills", 935_00, 1_200_00, "⌂") {}
            GroupHeader("Going out", 96_50, 80_00) {}
            GroupHeader("Daily life", 203_40, 0) {}
        }
    }
}

@Composable
fun ControlsPage() = DiodeScaffold {
    var period by remember { mutableIntStateOf(1) }
    var end by remember { mutableIntStateOf(1) }
    var monthly by remember { mutableStateOf(true) }
    DiodeText("Controls", Diode.type.title)
    Section("Buttons", "Only one filled button per context") {
        DiodeButton("Add an expense", {}, Modifier.fillMaxWidth(), Emphasis.Primary)
        DiodeButton("New group", {}, Modifier.fillMaxWidth())
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            DiodeButton("Cancel", {}, Modifier.weight(1f), Emphasis.Quiet)
            DiodeDangerButton("Remove", {}, Modifier.weight(1f))
        }
        DiodeButton("Start January", {}, Modifier.fillMaxWidth(), Emphasis.Primary, enabled = false)
    }
    Section("Choosing", "Words, or ideas that have an icon") {
        SegmentedControl(listOf("Week", "Month", "Year"), period, { period = it })
        RoundChoice(
            listOf(
                RoundOption(DiodeGlyph.Restart, "Start from zero"),
                RoundOption(DiodeGlyph.Box, "Set aside"),
                RoundOption(DiodeGlyph.ArrowRight, "Carry over"),
            ),
            end,
            { end = it },
        )
    }
    Section("Switch", "It acts right away") {
        DiodeSwitchRow("Repeats every month", monthly, { monthly = it })
        DiodeSwitchRow("Warn me when I go over", !monthly, { monthly = !it })
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun InputsPage() = DiodeScaffold {
    var name by remember { mutableStateOf("") }
    var pick by remember { mutableStateOf("Groceries") }
    var typed by remember { mutableStateOf("42.5") }
    var checked by remember { mutableStateOf(setOf("Rent")) }
    DiodeText("Inputs", Diode.type.title)
    Section("Keypad", "A long press on erase clears everything") {
        DiodeText(Money.withSymbol(typed.ifEmpty { "0" }), Diode.type.display)
        AmountKeypad({ typed = typeAmount(typed, it) }, { typed = "" })
    }
    Section("Field", "A name, never an amount") {
        DiodeTextField("Group name", name, { name = it }, placeholder = "Travel", error = "Give the group a name.".takeIf { name.isBlank() })
    }
    Section("Chips and checkboxes", "Pick a row, prepare a list") {
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("Rent", "Groceries", "Eating out", "Savings").forEach { DiodeChip(it, it == pick, { pick = it }) }
        }
        DiodeCard {
            listOf("Rent" to 850_00L, "Transit pass" to 65_00L).forEach { (label, amount) ->
                DiodeCheckRow(label, label in checked, { on -> checked = if (on) checked + label else checked - label }, trailing = Money.format(amount))
            }
            DiodeCheckRow("Phone plan", "Phone plan" in checked, { on -> checked = if (on) checked + "Phone plan" else checked - "Phone plan" }, trailing = Money.format(20_00), onTrailingClick = {})
        }
        DiodeCard {
            ValueRow("Paid on", "December 21") {}
            ValueRow("Gift", Money.format(35_00), "Birthday") {}
        }
    }
}
