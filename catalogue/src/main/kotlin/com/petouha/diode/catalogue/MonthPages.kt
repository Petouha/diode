package com.petouha.diode.catalogue

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.petouha.diode.*

private const val BUDGET = 2_400_00L
private const val SAVED_BEFORE = 1_360_00L

private data class DemoGroup(val name: String, val limit: Long, val lines: List<String>)

private val groups = listOf(
    DemoGroup("Bills", 1_200_00, listOf("Rent", "Transit pass", "Phone plan")),
    DemoGroup("Daily life", 0, listOf("Groceries", "Eating out")),
)

/** Made-up data, kept in memory. */
@Composable
fun MonthPage(startWithSheet: Boolean = false) {
    var amounts by remember {
        mutableStateOf(
            mapOf(
                "Rent" to 850_00L, "Transit pass" to 65_00L, "Phone plan" to 20_00L,
                "Groceries" to 162_40L, "Eating out" to 41_00L, "Savings" to 180_00L,
            ),
        )
    }
    var latest by remember { mutableLongStateOf(18_75) }
    var sheet by remember { mutableStateOf(startWithSheet) }
    var target by remember { mutableStateOf("Groceries") }
    var typed by remember { mutableStateOf(if (startWithSheet) "42.5" else "") }

    val spent = amounts.values.sum()
    val reserved = groups.sumOf { g -> if (g.limit == 0L) 0L else (g.limit - g.lines.sumOf { amounts[it] ?: 0L }).coerceAtLeast(0) }
    val left = BUDGET - spent - reserved
    val saved = amounts.getValue("Savings")
    val over = left < 0
    val open = { line: String -> target = line; typed = ""; sheet = true }

    DiodeScaffold(
        bottomBar = {
            FloatingBar(
                listOf(
                    BarItem(DiodeGlyph.Home, "The month", current = true) {},
                    BarItem(DiodeGlyph.ChevronRight, "Prepare January") {},
                ),
                DiodeGlyph.Plus,
                "Add an expense",
            ) { open(target) }
        },
        overlay = {
            DiodeSheet(sheet, "Add an expense", { sheet = false }) {
                AddExpense(typed, { typed = typeAmount(typed, it) }, { typed = "" }, amounts.keys, target, { target = it }) { cents ->
                    amounts = amounts + (target to (amounts[target] ?: 0L) + cents)
                    latest = cents
                    sheet = false
                }
            }
        },
    ) {
        DiodeText("December", Diode.type.title, Modifier.padding(top = 20.dp, bottom = 4.dp))
        TileGrid {
            Tile(TileSpan.Banner, now = !over) {
                Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        DotText(
                            Money.digits(if (over) -left else left),
                            maxPitch = 9.dp,
                            color = if (over) Diode.colors.signalText else Diode.colors.text,
                            spokenText = Money.format(if (over) -left else left),
                        )
                        DiodeText((if (over) "over the budget of " else "left out of ") + Money.format(BUDGET))
                    }
                    DotGrid(
                        listOf(DotPart(DotTone.Spent, spent - latest), DotPart(DotTone.Latest, latest), DotPart(DotTone.Reserved, reserved)),
                        BUDGET,
                        "${Money.format(spent)} spent, ${Money.format(reserved)} reserved",
                    )
                    if (!over) DotLegend(monthLegend)
                }
            }
            Tile(TileSpan.Square, shape = DiodeShapes.round) { MonthDial(22, 31, "Dec", "December 22") }
            FigureTile("Savings", Money.format(SAVED_BEFORE + saved), "+ ${Money.format(saved)} this month") { open("Savings") }
        }
        groups.forEach { g ->
            DiodeCard {
                GroupHeader(g.name, g.lines.sumOf { amounts[it] ?: 0L }, g.limit) {}
                g.lines.forEach { line -> LineRow(line, amounts[line]) { open(line) } }
                AddRow("Add a row") {}
            }
        }
        DiodeButton("New group", {}, Modifier.fillMaxWidth(), glyph = DiodeGlyph.Plus)
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun AddExpense(
    typed: String,
    onKey: (AmountKey) -> Unit,
    onClear: () -> Unit,
    lines: Collection<String>,
    target: String,
    onTarget: (String) -> Unit,
    onAdd: (Long) -> Unit,
) {
    val cents = Money.parse(typed) ?: 0L
    DiodeText(Money.withSymbol(typed.ifEmpty { "0" }), Diode.type.display, color = if (typed.isEmpty()) Diode.colors.outline else Diode.colors.text)
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        lines.forEach { DiodeChip(it, it == target, { onTarget(it) }) }
    }
    AmountKeypad(onKey, onClear)
    DiodeButton("Add", { onAdd(cents) }, Modifier.fillMaxWidth(), Emphasis.Primary, enabled = cents > 0)
}

@Composable
fun NewMonthPage(onStart: () -> Unit) {
    var off by remember { mutableStateOf(setOf("Transit pass")) }
    DiodeScaffold(
        bottomBar = {
            DiodeBottomBar { DiodeButton("Start January", onStart, Modifier.fillMaxWidth(), Emphasis.Primary) }
        },
    ) {
        DiodeText("January", Diode.type.title)
        DiodeText("Starting amount", color = Diode.colors.textMuted)
        DiodeText(Money.format(BUDGET), Diode.type.display)
        DiodeText("Your usual rows are already here. Uncheck the ones you do not need this month.", color = Diode.colors.textMuted)
        val defaults = mapOf("Rent" to 850_00L, "Transit pass" to 65_00L, "Phone plan" to 20_00L)
        groups.forEach { g ->
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                DiodeText(g.name, Diode.type.heading)
                DiodeCard {
                    g.lines.forEach { line ->
                        DiodeCheckRow(
                            line,
                            line !in off,
                            { on -> off = if (on) off - line else off + line },
                            trailing = defaults[line]?.let(Money::format) ?: "To fill in",
                        )
                    }
                }
            }
        }
    }
}
