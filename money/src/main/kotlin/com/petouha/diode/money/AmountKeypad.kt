package com.petouha.diode.money

import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.petouha.diode.Diode
import com.petouha.diode.DiodeGlyph
import com.petouha.diode.DiodeIcon
import com.petouha.diode.DiodeShapes
import com.petouha.diode.DiodeText
import com.petouha.diode.pressFeedback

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
