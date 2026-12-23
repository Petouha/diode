package com.petouha.diode

import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp

/** Two or three words, one selected. The selected segment is only slightly lighter. */
@Composable
fun SegmentedControl(options: List<String>, selected: Int, onSelect: (Int) -> Unit, modifier: Modifier = Modifier) {
    val colors = Diode.colors
    Row(
        modifier.fillMaxWidth().selectableGroup().clip(DiodeShapes.round).background(if (LocalInSheet.current) colors.page else colors.card).padding(4.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        options.forEachIndexed { i, option ->
            val on = i == selected
            val source = remember { MutableInteractionSource() }
            val background by animateColorAsState(if (on) colors.control else Color.Transparent, label = "segment")
            Box(
                Modifier
                    .weight(1f)
                    .heightIn(min = DiodeSpace.touch)
                    .pressFeedback(source, DiodeShapes.round)
                    .clip(DiodeShapes.round)
                    .background(background)
                    .selectable(on, source, indication = null, role = Role.RadioButton) { onSelect(i) }
                    .padding(horizontal = 8.dp, vertical = 10.dp),
                contentAlignment = Alignment.Center,
            ) {
                DiodeText(option, color = if (on) colors.text else colors.textMuted, align = TextAlign.Center)
            }
        }
    }
}

data class RoundOption(val glyph: DiodeGlyph, val label: String)

/** Ideas that have an icon, with their name underneath. */
@Composable
fun RoundChoice(options: List<RoundOption>, selected: Int, onSelect: (Int) -> Unit, modifier: Modifier = Modifier) {
    val colors = Diode.colors
    Row(modifier.fillMaxWidth().selectableGroup()) {
        options.forEachIndexed { i, option ->
            val on = i == selected
            val source = remember { MutableInteractionSource() }
            val background by animateColorAsState(if (on) colors.filled else colors.control, label = "round")
            Column(
                Modifier
                    .weight(1f)
                    .pressFeedback(source, DiodeShapes.card)
                    .selectable(on, source, indication = null, role = Role.RadioButton) { onSelect(i) }
                    .padding(vertical = 8.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Box(Modifier.size(64.dp).background(background, CircleShape), Alignment.Center) {
                    DiodeIcon(option.glyph, size = 24.dp, color = if (on) colors.onFilled else colors.text)
                }
                DiodeText(option.label, Diode.type.support, color = if (on) colors.text else colors.textMuted, align = TextAlign.Center)
            }
        }
    }
}
