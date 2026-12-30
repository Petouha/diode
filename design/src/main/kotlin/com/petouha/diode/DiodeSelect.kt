package com.petouha.diode

import androidx.compose.animation.ExitTransition
import androidx.compose.animation.core.MutableTransitionState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntRect
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupPositionProvider
import androidx.compose.ui.window.PopupProperties

/** Under its field, or above when there is more room there. It never leaves the screen. */
internal class BesideField(private val gap: Int) : PopupPositionProvider {
    override fun calculatePosition(anchorBounds: IntRect, windowSize: IntSize, layoutDirection: LayoutDirection, popupContentSize: IntSize): IntOffset {
        val under = anchorBounds.bottom + gap
        val above = anchorBounds.top - gap - popupContentSize.height
        val fits = under + popupContentSize.height <= windowSize.height
        val y = if (fits || windowSize.height - anchorBounds.bottom >= anchorBounds.top) under else above
        return IntOffset(anchorBounds.left, y.coerceIn(0, (windowSize.height - popupContentSize.height).coerceAtLeast(0)))
    }
}

/**
 * Picks one in a longer list. Up to four short choices, [SegmentedControl] or [DiodeChip] show them all at once.
 * [selected] is null as long as nothing is chosen: [placeholder] then says what to choose.
 */
@Composable
fun DiodeSelect(
    label: String,
    options: List<String>,
    selected: Int?,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    placeholder: String = "",
) {
    val colors = Diode.colors
    val density = LocalDensity.current
    var open by remember { mutableStateOf(false) }
    var width by remember { mutableIntStateOf(0) }
    val source = remember { MutableInteractionSource() }
    val turn by animateFloatAsState(if (open) 180f else 0f, tween(DiodeMotion.STEP, easing = DiodeMotion.Out), label = "chevron")
    val shown = selected?.let(options::getOrNull)
    Column(modifier.fillMaxWidth(), Arrangement.spacedBy(8.dp)) {
        DiodeText(label, Diode.type.support, color = colors.textMuted)
        Box(Modifier.fillMaxWidth().onSizeChanged { width = it.width }) {
            Row(
                Modifier
                    .fillMaxWidth()
                    .pressFeedback(source, DiodeShapes.round)
                    .heightIn(min = 56.dp)
                    .clip(DiodeShapes.round)
                    .background(plateColor())
                    .clickable(source, indication = null, role = Role.DropdownList) { open = true }
                    .semantics { contentDescription = label }
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                Arrangement.spacedBy(12.dp),
                Alignment.CenterVertically,
            ) {
                DiodeText(shown ?: placeholder, modifier = Modifier.weight(1f), color = if (shown == null) colors.textMuted else colors.text, maxLines = 1)
                DiodeIcon(DiodeGlyph.ChevronDown, Modifier.rotate(turn), color = colors.textMuted)
            }
            if (open) {
                Popup(remember(density) { BesideField(with(density) { 8.dp.roundToPx() }) }, { open = false }, PopupProperties(focusable = true)) {
                    // Named in full: inside a column, the short name is that of another function.
                    androidx.compose.animation.AnimatedVisibility(
                        remember { MutableTransitionState(false).apply { targetState = true } },
                        enter = fadeIn(tween(DiodeMotion.STATE)),
                        exit = ExitTransition.None,
                    ) {
                        // It opens on the current choice.
                        val scroll = rememberScrollState(with(density) { DiodeSpace.touch.roundToPx() } * ((selected ?: 0) - 2).coerceAtLeast(0))
                        Column(
                            Modifier
                                .width(with(density) { width.toDp() })
                                .heightIn(max = 320.dp)
                                .clip(DiodeShapes.card)
                                .background(colors.control)
                                .verticalScroll(scroll)
                                .padding(8.dp)
                                .selectableGroup(),
                        ) {
                            options.forEachIndexed { i, option ->
                                Option(option, i == selected) {
                                    open = false
                                    onSelect(i)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun Option(text: String, on: Boolean, onClick: () -> Unit) {
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    val focused by source.collectIsFocusedAsState()
    Row(
        Modifier
            .fillMaxWidth()
            .heightIn(min = DiodeSpace.touch)
            .clip(RoundedCornerShape(16.dp))
            .background(if (pressed || focused) Diode.colors.card else Diode.colors.control)
            .selectable(on, source, indication = null, role = Role.RadioButton, onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 10.dp),
        Arrangement.spacedBy(12.dp),
        Alignment.CenterVertically,
    ) {
        DiodeText(text, modifier = Modifier.weight(1f))
        if (on) DiodeIcon(DiodeGlyph.Check, size = 20.dp)
    }
}
