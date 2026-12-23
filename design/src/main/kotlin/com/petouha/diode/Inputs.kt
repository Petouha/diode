package com.petouha.diode

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * Keypad for amounts. It replaces the system keyboard whenever money is typed.
 * A long press on the erase key clears the input.
 *
 * Based on Keypad from nothing-os5-concepts, (c) 2026 Yehia Seyam, MIT license
 * (docs/licenses/nothing-os5-concepts-MIT.txt).
 */
@Composable
fun AmountKeypad(onKey: (AmountKey) -> Unit, onClear: () -> Unit, modifier: Modifier = Modifier) {
    val haptic = LocalHapticFeedback.current
    val colors = Diode.colors
    val erase = stringResource(R.string.diode_erase)
    val decimal = stringResource(R.string.diode_decimal)
    val clear = stringResource(R.string.diode_clear)
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        AmountKey.entries.chunked(3).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                row.forEach { key ->
                    val source = remember { MutableInteractionSource() }
                    Box(
                        Modifier
                            .weight(1f)
                            .pressFeedback(source, DiodeShapes.round)
                            .heightIn(min = 54.dp)
                            .clip(DiodeShapes.round)
                            .background(colors.control)
                            .combinedClickable(
                                interactionSource = source,
                                indication = null,
                                role = Role.Button,
                                onLongClickLabel = clear.takeIf { key == AmountKey.Erase },
                                onLongClick = onClear.takeIf { key == AmountKey.Erase },
                            ) {
                                haptic.performHapticFeedback(HapticFeedbackType.KeyboardTap)
                                onKey(key)
                            }
                            .semantics {
                                if (key == AmountKey.Erase) contentDescription = erase
                                if (key == AmountKey.Decimal) contentDescription = decimal
                            },
                        contentAlignment = Alignment.Center,
                    ) {
                        if (key == AmountKey.Erase) {
                            DiodeIcon(DiodeGlyph.Backspace, size = 24.dp)
                        } else {
                            val face = if (key == AmountKey.Decimal) Money.style.decimal.toString() else key.label
                            DiodeText(face, Diode.type.mono.copy(fontSize = 22.sp, lineHeight = 28.sp))
                        }
                    }
                }
            }
        }
    }
}

/**
 * Text field: the name of a row or a group. An amount goes through [AmountKeypad].
 * [autoFocus] opens the keyboard as soon as the field appears: for when the user just asked for it.
 */
@Composable
fun DiodeTextField(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    placeholder: String = "",
    error: String? = null,
    autoFocus: Boolean = false,
) {
    val focus = remember { FocusRequester() }
    if (autoFocus) LaunchedEffect(Unit) { focus.requestFocus() }
    val colors = Diode.colors
    val source = remember { MutableInteractionSource() }
    val focused by source.collectIsFocusedAsState()
    val border = if (error != null) colors.signalText else if (focused) colors.outline else Color.Transparent
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        DiodeText(label, Diode.type.support, color = colors.textMuted)
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            modifier = Modifier.fillMaxWidth().focusRequester(focus).semantics { contentDescription = label },
            textStyle = Diode.type.body.copy(color = colors.text),
            keyboardOptions = KeyboardOptions(KeyboardCapitalization.Sentences, imeAction = ImeAction.Done),
            singleLine = true,
            interactionSource = source,
            cursorBrush = SolidColor(colors.text),
            decorationBox = { field ->
                Box(
                    Modifier
                        .heightIn(min = 56.dp)
                        .clip(DiodeShapes.round)
                        .background(plateColor())
                        .border(2.dp, border, DiodeShapes.round)
                        .padding(horizontal = 20.dp, vertical = 14.dp),
                    contentAlignment = Alignment.CenterStart,
                ) {
                    if (value.isEmpty()) DiodeText(placeholder, color = colors.textMuted)
                    field()
                }
            },
        )
        if (error != null) DiodeText(error, Diode.type.support, color = colors.signalText)
    }
}

/** Turning on and turning off do not feel the same under the finger. */
@Composable
private fun withToggleHaptic(onChange: (Boolean) -> Unit): (Boolean) -> Unit {
    val haptic = LocalHapticFeedback.current
    return { on ->
        haptic.performHapticFeedback(if (on) HapticFeedbackType.ToggleOn else HapticFeedbackType.ToggleOff)
        onChange(on)
    }
}

/** Switch: takes effect right away. The whole row is clickable. */
@Composable
fun DiodeSwitchRow(label: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit, modifier: Modifier = Modifier) {
    val colors = Diode.colors
    val knob by animateDpAsState(
        if (checked) 28.dp else 4.dp,
        spring(Spring.DampingRatioLowBouncy, Spring.StiffnessMediumLow),
        label = "knob",
    )
    val track by animateColorAsState(if (checked) colors.filled else Color.Transparent, label = "track")
    Row(
        modifier
            .fillMaxWidth()
            .heightIn(min = 56.dp)
            .toggleable(checked, role = Role.Switch, onValueChange = withToggleHaptic(onCheckedChange)),
        horizontalArrangement = Arrangement.spacedBy(16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        DiodeText(label, modifier = Modifier.weight(1f))
        Box(
            Modifier
                .size(56.dp, 32.dp)
                .clip(DiodeShapes.round)
                .background(track)
                .border(2.dp, if (checked) colors.filled else colors.outline, DiodeShapes.round),
        ) {
            Box(
                Modifier
                    .offset(x = knob, y = 4.dp)
                    .size(24.dp)
                    .clip(CircleShape)
                    .background(if (checked) colors.onFilled else colors.outline),
            )
        }
    }
}

/**
 * Checkbox: prepares a list that a button will confirm. Unchecked, the row stays readable but struck through.
 * With [onTrailingClick], the value on the right becomes a control of its own: tapping it checks nothing.
 */
@Composable
fun DiodeCheckRow(
    label: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    trailing: String = "",
    onTrailingClick: (() -> Unit)? = null,
) {
    val colors = Diode.colors
    val content = if (checked) colors.text else colors.textMuted
    val fill by animateColorAsState(if (checked) colors.filled else Color.Transparent, tween(DiodeMotion.STATE), label = "check")
    val tick by animateFloatAsState(if (checked) 1f else 0f, tween(DiodeMotion.STATE, easing = DiodeMotion.Out), label = "tick")
    Row(
        modifier
            .fillMaxWidth()
            .clip(DiodeShapes.inner)
            .background(colors.card)
            .heightIn(min = 60.dp)
            .toggleable(checked, role = Role.Checkbox, onValueChange = withToggleHaptic(onCheckedChange))
            .padding(horizontal = DiodeSpace.insideCard, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(14.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            Modifier
                .size(26.dp)
                .clip(CircleShape)
                .background(fill)
                .border(2.dp, if (checked) colors.filled else colors.outline, CircleShape),
            contentAlignment = Alignment.Center,
        ) {
            DiodeIcon(
                DiodeGlyph.Check,
                Modifier.graphicsLayer {
                    alpha = tick
                    scaleX = 0.6f + 0.4f * tick
                    scaleY = scaleX
                },
                18.dp,
                colors.onFilled,
            )
        }
        DiodeText(
            label,
            Diode.type.body.copy(textDecoration = if (checked) TextDecoration.None else TextDecoration.LineThrough),
            Modifier.weight(1f),
            content,
        )
        if (onTrailingClick != null) {
            Box(
                Modifier
                    .heightIn(min = DiodeSpace.touch)
                    .clip(DiodeShapes.round)
                    .background(colors.control)
                    .clickable(role = Role.Button, onClick = onTrailingClick)
                    .padding(horizontal = 16.dp),
                contentAlignment = Alignment.Center,
            ) {
                DiodeValue(trailing, color = content, alignment = Alignment.Center)
            }
        } else if (trailing.isNotEmpty()) {
            DiodeText(trailing, color = content)
        }
    }
}
