package com.petouha.diode

import androidx.compose.foundation.background
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp

/** [value] one [step] further, kept inside [range]. */
internal fun stepped(value: Int, step: Int, range: IntRange): Int =
    (value.toLong() + step).coerceIn(range.first.toLong(), range.last.toLong()).toInt()

/** A small number, one step at a time. It can also be typed. [label]: what a screen reader calls it. */
@Composable
fun DiodeStepper(
    label: String,
    value: Int,
    onValueChange: (Int) -> Unit,
    modifier: Modifier = Modifier,
    range: IntRange = 0..Int.MAX_VALUE,
    step: Int = 1,
) = Controls(
    label, value, onValueChange, range, step,
    modifier.clip(DiodeShapes.round).background(if (LocalInSheet.current) Diode.colors.page else Diode.colors.card).padding(6.dp),
)

/** The same, at the end of a row that says what is counted. */
@Composable
fun DiodeStepperRow(label: String, value: Int, onValueChange: (Int) -> Unit, range: IntRange = 0..Int.MAX_VALUE, step: Int = 1) {
    PressableRow(null, minHeight = 60.dp) {
        DiodeText(label, modifier = Modifier.weight(1f))
        Controls(label, value, onValueChange, range, step, Modifier)
    }
}

@Composable
private fun Controls(label: String, value: Int, onValueChange: (Int) -> Unit, range: IntRange, step: Int, modifier: Modifier) {
    // What is being typed may be empty, or not in range yet: it only counts once it is.
    var typed by remember(value) { mutableStateOf(value.toString()) }
    var focused by remember { mutableStateOf(false) }
    val focus = LocalFocusManager.current
    val source = remember { MutableInteractionSource() }
    fun set(next: Int) = if (next != value) onValueChange(next) else typed = value.toString()
    Row(modifier, Arrangement.spacedBy(4.dp), Alignment.CenterVertically) {
        DiodeIconButton(DiodeGlyph.Minus, stringResource(R.string.diode_less), { set(stepped(value, -step, range)) }, enabled = value > range.first)
        BasicTextField(
            typed,
            { text ->
                typed = text.filterIndexed { i, c -> c in '0'..'9' || (c == '-' && i == 0 && range.first < 0) }.take(11)
                typed.toIntOrNull()?.let { if (it in range && it != value) onValueChange(it) }
            },
            Modifier
                .width(64.dp)
                .height(DiodeSpace.touch)
                .focusOutline(source)
                .onFocusChanged {
                    if (focused && !it.isFocused) set((typed.toLongOrNull() ?: value.toLong()).coerceIn(range.first.toLong(), range.last.toLong()).toInt())
                    focused = it.isFocused
                }
                .semantics { contentDescription = label },
            textStyle = Diode.type.heading.copy(color = Diode.colors.text, textAlign = TextAlign.Center),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number, imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions { focus.clearFocus() },
            singleLine = true,
            interactionSource = source,
            cursorBrush = SolidColor(Diode.colors.text),
            decorationBox = { field -> Box(contentAlignment = Alignment.Center) { field() } },
        )
        DiodeIconButton(DiodeGlyph.Plus, stringResource(R.string.diode_more), { set(stepped(value, step, range)) }, enabled = value < range.last)
    }
}
