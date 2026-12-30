package com.petouha.diode

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp

/**
 * Several views in the same place, with a lit dot under the current one. [content] draws the view it is given.
 * Tabs change what is shown. To choose a value, use [SegmentedControl].
 */
@Composable
fun DiodeTabs(
    tabs: List<String>,
    selected: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable ColumnScope.(Int) -> Unit,
) {
    Column(modifier.fillMaxWidth(), Arrangement.spacedBy(12.dp)) {
        Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).selectableGroup(), Arrangement.spacedBy(4.dp)) {
            tabs.forEachIndexed { i, tab -> OneTab(tab, i == selected) { onSelect(i) } }
        }
        AnimatedContent(selected, Modifier.fillMaxWidth(), { DiodeMotion.step(targetState >= initialState) }, label = "tabs") { shown ->
            Column(Modifier.fillMaxWidth(), Arrangement.spacedBy(12.dp)) { content(shown) }
        }
    }
}

private val TabShape = RoundedCornerShape(16.dp)

@Composable
private fun OneTab(text: String, on: Boolean, onClick: () -> Unit) {
    val colors = Diode.colors
    val source = remember { MutableInteractionSource() }
    val view = remember { BringIntoViewRequester() }
    val dot by animateFloatAsState(if (on) 1f else 0f, tween(DiodeMotion.STATE, easing = DiodeMotion.Out), label = "dot")
    val color by animateColorAsState(if (on) colors.text else colors.textMuted, tween(DiodeMotion.STATE), label = "tab")
    // Past the edge, the current tab comes back into sight. Not at first: it would move the whole page to it.
    val before = remember { booleanArrayOf(on) }
    LaunchedEffect(on) {
        if (on && !before[0]) view.bringIntoView()
        before[0] = on
    }
    Box(
        Modifier
            .bringIntoViewRequester(view)
            .pressFeedback(source, TabShape)
            .heightIn(min = 52.dp)
            .selectable(on, source, indication = null, role = Role.Tab, onClick = onClick)
            .drawBehind { drawCircle(colors.text, 3.dp.toPx() * dot, Offset(center.x, size.height - 9.dp.toPx())) }
            .padding(start = 14.dp, end = 14.dp, bottom = 6.dp),
        Alignment.Center,
    ) {
        DiodeText(text, Diode.type.heading, color = color, maxLines = 1)
    }
}
