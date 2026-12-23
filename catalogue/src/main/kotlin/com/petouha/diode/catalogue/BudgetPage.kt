package com.petouha.diode.catalogue

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.petouha.diode.*
import com.petouha.diode.money.*

private const val BUDGET = 2_400_00L
private const val SAVED_BEFORE = 1_360_00L

private data class DemoGroup(val name: String, val limit: Long, val lines: List<String>)

private val groups = listOf(
    DemoGroup("Bills", 1_200_00, listOf("Rent", "Transit pass", "Phone plan")),
    DemoGroup("Daily life", 0, listOf("Groceries", "Eating out")),
)

val budgetLegend = listOf(
    DotTone.Lit to "Free",
    DotTone.Dim to "Reserved",
    DotTone.Signal to "Last added",
    DotTone.Unlit to "Spent",
)

private fun limitNote(used: Long, limit: Long) = when {
    limit == 0L -> ""
    used <= limit -> "${Money.format(limit - used)} left of ${Money.format(limit)}"
    else -> "${Money.format(used - limit)} over the ${Money.format(limit)} limit"
}

/** The only screen that uses the money module. Made-up data, kept in memory. */
@Composable
fun BudgetPage(startWithSheet: Boolean = false) {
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
                    BarItem(DiodeGlyph.Settings, "Settings") {},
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
        ScreenTitle("December")
        TileGrid {
            FigureBanner(
                figure = Money.digits(if (over) -left else left),
                spokenFigure = Money.format(if (over) -left else left),
                note = (if (over) "over the budget of " else "left out of ") + Money.format(BUDGET),
                parts = listOf(DotPart(DotTone.Unlit, spent - latest), DotPart(DotTone.Signal, latest), DotPart(DotTone.Dim, reserved)),
                total = BUDGET,
                description = "${Money.format(spent)} spent, ${Money.format(reserved)} reserved",
                legend = budgetLegend,
                now = !over,
                over = over,
            )
            Tile(TileSpan.Square, shape = DiodeShapes.round) { Dial(22, 31, "Dec", "December 22") }
            FigureTile("Savings", Money.format(SAVED_BEFORE + saved), "+ ${Money.format(saved)} this month") { open("Savings") }
        }
        groups.forEach { g ->
            DiodeCard {
                val used = g.lines.sumOf { amounts[it] ?: 0L }
                GroupHeader(g.name, Money.format(used), limitNote(used, g.limit), if (g.limit == 0L) null else used.toFloat() / g.limit) {}
                g.lines.forEach { line ->
                    val amount = amounts[line]
                    ValueRow(line, amount?.let(Money::format) ?: "To fill in", muted = amount == null) { open(line) }
                }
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
