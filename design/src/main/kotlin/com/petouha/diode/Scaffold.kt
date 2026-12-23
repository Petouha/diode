package com.petouha.diode

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import dev.chrisbanes.haze.HazeState
import dev.chrisbanes.haze.hazeSource

/*
 * Frame based on nothing-os5-concepts, (c) 2026 Yehia Seyam, MIT license
 * (docs/licenses/nothing-os5-concepts-MIT.txt).
 */

/** Frame of a screen: scrolling content, a glass bottom bar, sheets on top. */
@Composable
fun DiodeScaffold(
    bottomBar: @Composable () -> Unit = {},
    overlay: @Composable BoxScope.() -> Unit = {},
    content: @Composable ColumnScope.() -> Unit,
) = DiodePages(Unit, { 0 }, bottomBar, overlay) { content() }

/**
 * The same frame for several screens: the bar stays put, only the content slides.
 * [depth] sets the direction: going deeper comes from the right, going back comes from the left.
 */
@Composable
fun <T> DiodePages(
    page: T,
    depth: (T) -> Int,
    bottomBar: @Composable () -> Unit = {},
    overlay: @Composable BoxScope.() -> Unit = {},
    content: @Composable ColumnScope.(T) -> Unit,
) {
    val source = remember { HazeState() }
    Box(Modifier.fillMaxSize().background(Diode.colors.page)) {
        AnimatedContent(
            page,
            Modifier.fillMaxSize().hazeSource(source).background(Diode.colors.page),
            { DiodeMotion.sideways(forward = depth(targetState) >= depth(initialState)) },
            label = "pages",
        ) { shown ->
            Column(
                Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .statusBarsPadding()
                    .navigationBarsPadding()
                    .padding(start = DiodeSpace.edge, end = DiodeSpace.edge, top = 16.dp, bottom = 116.dp),
                verticalArrangement = Arrangement.spacedBy(DiodeSpace.betweenCards),
            ) { content(shown) }
        }
        CompositionLocalProvider(LocalGlassSource provides source) {
            Box(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(horizontal = 12.dp, vertical = 12.dp)) { bottomBar() }
            overlay()
        }
    }
}

/** Bottom bar for a screen that expects a single action, spelled out. */
@Composable
fun DiodeBottomBar(content: @Composable () -> Unit) {
    Box(Modifier.fillMaxWidth().glass(DiodeShapes.round).padding(8.dp)) { content() }
}

data class BarItem(val glyph: DiodeGlyph, val label: String, val current: Boolean = false, val onClick: () -> Unit)

/** Floating bar for a screen you browse: navigation on glass, the main action beside it. */
@Composable
fun FloatingBar(items: List<BarItem>, glyph: DiodeGlyph, label: String, onAction: () -> Unit) {
    val colors = Diode.colors
    Row(
        Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(Modifier.glass(DiodeShapes.round).padding(6.dp)) {
            items.forEach { item ->
                BarButton(item.glyph, item.label, 52.dp, if (item.current) colors.control else Color.Transparent, colors.text, item.current, item.onClick)
            }
        }
        BarButton(glyph, label, 66.dp, colors.signal, colors.onSignal, current = false, onAction)
    }
}

@Composable
private fun BarButton(
    glyph: DiodeGlyph,
    label: String,
    size: Dp,
    background: Color,
    foreground: Color,
    current: Boolean,
    onClick: () -> Unit,
) {
    val source = remember { MutableInteractionSource() }
    Box(
        Modifier
            .pressFeedback(source, DiodeShapes.round)
            .size(size)
            .clip(DiodeShapes.round)
            .background(background)
            .clickable(source, null, role = Role.Button, onClick = onClick)
            .semantics {
                contentDescription = label
                selected = current
            },
        contentAlignment = Alignment.Center,
    ) {
        DiodeIcon(glyph, size = 24.dp, color = foreground)
    }
}

/** Bottom sheet. [onStepBack]: when it has several steps, goes back to the previous one. */
@Composable
fun BoxScope.DiodeSheet(
    visible: Boolean,
    title: String,
    onDismiss: () -> Unit,
    onStepBack: (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit,
) {
    val close = stringResource(R.string.diode_close)
    BackHandler(visible, onStepBack ?: onDismiss)
    AnimatedVisibility(visible, enter = fadeIn(), exit = fadeOut()) {
        Box(
            Modifier
                .fillMaxSize()
                .background(Diode.colors.scrim)
                .clickable(remember { MutableInteractionSource() }, null, onClickLabel = close, onClick = onDismiss),
        )
    }
    AnimatedVisibility(
        visible,
        Modifier.align(Alignment.BottomCenter),
        enter = slideInVertically(spring(0.85f, Spring.StiffnessMediumLow)) { it },
        exit = slideOutVertically(spring(Spring.DampingRatioNoBouncy, Spring.StiffnessMedium)) { it },
    ) {
        Column(
            Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .windowInsetsPadding(WindowInsets.ime.union(WindowInsets.navigationBars))
                .padding(8.dp)
                .clip(DiodeShapes.sheet)
                .background(Diode.colors.card)
                .semantics { paneTitle = title }
                // The sheet swallows taps, otherwise they go through to the scrim and close it.
                .pointerInput(Unit) { detectTapGestures {} }
                .verticalScroll(rememberScrollState())
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(18.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                DiodeText(title, Diode.type.mono, Modifier.weight(1f))
                if (onStepBack != null) DiodeIconButton(DiodeGlyph.ChevronLeft, stringResource(R.string.diode_step_back), onStepBack)
                DiodeIconButton(DiodeGlyph.Close, close, onDismiss)
            }
            CompositionLocalProvider(LocalInSheet provides true) { content() }
        }
    }
}

/** Says what was just removed, and lets the user put it back. */
@Composable
fun BoxScope.UndoBar(visible: Boolean, message: String, action: String, onUndo: () -> Unit) {
    AnimatedVisibility(
        visible,
        Modifier.align(Alignment.BottomCenter),
        enter = slideInVertically { it } + fadeIn(),
        exit = slideOutVertically { it } + fadeOut(),
    ) {
        Row(
            Modifier
                .navigationBarsPadding()
                .padding(start = 12.dp, end = 12.dp, bottom = 100.dp)
                .fillMaxWidth()
                .heightIn(min = 56.dp)
                .glass(DiodeShapes.card)
                .semantics { liveRegion = LiveRegionMode.Polite }
                .padding(start = 20.dp, end = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            DiodeText(message, Diode.type.support, Modifier.weight(1f))
            Box(Modifier.heightIn(min = DiodeSpace.touch).clickable(onClick = onUndo).padding(horizontal = 14.dp), Alignment.Center) {
                DiodeText(action, Diode.type.body.copy(textDecoration = TextDecoration.Underline))
            }
        }
    }
}
