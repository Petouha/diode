package com.petouha.diode

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.EnterExitState
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.ScrollState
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
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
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
import androidx.compose.ui.unit.Velocity
import androidx.compose.ui.unit.dp
import dev.chrisbanes.haze.HazeState
import dev.chrisbanes.haze.hazeSource
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.launch

/*
 * Frame based on nothing-os5-concepts, (c) 2026 Yehia Seyam, MIT license
 * (docs/licenses/nothing-os5-concepts-MIT.txt).
 */

/** The scrolling of the page being shown, for a page that has to bring back what just changed. */
val LocalPageScroll = compositionLocalOf<ScrollState?> { null }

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
            val scroll = rememberScrollState()
            Column(
                Modifier
                    .fillMaxSize()
                    .verticalScroll(scroll)
                    .statusBarsPadding()
                    .navigationBarsPadding()
                    .padding(start = DiodeSpace.edge, end = DiodeSpace.edge, top = 16.dp, bottom = 116.dp),
                verticalArrangement = Arrangement.spacedBy(DiodeSpace.betweenCards),
            ) { CompositionLocalProvider(LocalPageScroll provides scroll) { content(shown) } }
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

// Past a third of its height, or thrown faster than this, a sheet closes. Slower, it comes back up.
private const val CLOSING_SHARE = 1f / 3
private val ClosingSpeed = 500.dp

/** How far a finger has pulled the sheet down. The content scrolls first; what it does not use moves the sheet. */
private class SheetDrag(private val scope: CoroutineScope, private val closingSpeed: Float) : NestedScrollConnection {
    val offset = Animatable(0f)
    var height by mutableIntStateOf(0)
    var onClose: () -> Unit = {}

    // A finger bringing long content back to its top must not close the sheet by going too far.
    private var scrolled = false

    private fun move(by: Float): Float {
        val next = (offset.value + by).coerceAtLeast(0f)
        val used = next - offset.value
        if (used != 0f) scope.launch(start = CoroutineStart.UNDISPATCHED) { offset.snapTo(next) }
        return used
    }

    override fun onPreScroll(available: Offset, source: NestedScrollSource): Offset =
        // Going back up, the sheet returns to its place before its content scrolls.
        if (source == NestedScrollSource.UserInput && available.y < 0 && offset.value > 0) Offset(0f, move(available.y)) else Offset.Zero

    override fun onPostScroll(consumed: Offset, available: Offset, source: NestedScrollSource): Offset {
        if (source != NestedScrollSource.UserInput) return Offset.Zero
        if (consumed.y != 0f) scrolled = true
        return if (available.y > 0 && !scrolled) Offset(0f, move(available.y)) else Offset.Zero
    }

    override suspend fun onPreFling(available: Velocity): Velocity {
        scrolled = false
        if (offset.value == 0f) return Velocity.Zero
        val closes = available.y > closingSpeed || (offset.value > height * CLOSING_SHARE && available.y > -closingSpeed)
        if (closes) onClose() else scope.launch { offset.animateTo(0f, spring(Spring.DampingRatioNoBouncy, Spring.StiffnessMedium), available.y) }
        return available
    }
}

/**
 * Bottom sheet. It closes with its cross, a tap outside, or pulled down by a finger.
 * [onStepBack]: when it has several steps, goes back to the previous one.
 */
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
    val scope = rememberCoroutineScope()
    val closingSpeed = with(LocalDensity.current) { ClosingSpeed.toPx() }
    val drag = remember(scope, closingSpeed) { SheetDrag(scope, closingSpeed) }
    drag.onClose = onDismiss
    // Let go, the sheet leaves from where the finger left it. The next one starts from its place.
    LaunchedEffect(visible) { if (visible) drag.offset.snapTo(0f) }
    val scrim = Diode.colors.scrim
    AnimatedVisibility(visible, enter = EnterTransition.None, exit = ExitTransition.None) {
        // The color fades, not the layer: a translucent layer as large as the screen is drawn twice on every frame.
        val shade by transition.animateFloat({ spring(stiffness = Spring.StiffnessMediumLow) }, label = "scrim") { if (it == EnterExitState.Visible) 1f else 0f }
        Box(
            Modifier
                .fillMaxSize()
                .drawBehind { drawRect(scrim, alpha = shade * (1f - (drag.offset.value / drag.height.coerceAtLeast(1)).coerceIn(0f, 1f))) }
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
                .onSizeChanged { drag.height = it.height }
                .graphicsLayer { translationY = drag.offset.value }
                .padding(8.dp)
                .clip(DiodeShapes.sheet)
                .background(Diode.colors.card)
                .semantics { paneTitle = title }
                // On its way out, it no longer answers: a second tap would do its action again.
                .pointerInput(visible) {
                    if (!visible) awaitPointerEventScope { while (true) awaitPointerEvent(PointerEventPass.Initial).changes.forEach { it.consume() } }
                }
                .nestedScroll(drag)
                // The sheet swallows taps, otherwise they go through to the scrim and close it.
                .pointerInput(Unit) { detectTapGestures {} }
                .verticalScroll(rememberScrollState())
                .padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(18.dp),
        ) {
            val handle = Diode.colors.outline
            Row(
                // Drawn in the padding above: the handle takes no room.
                Modifier.drawBehind {
                    val bar = Size(36.dp.toPx(), 4.dp.toPx())
                    drawRoundRect(handle, Offset((size.width - bar.width) / 2, -12.dp.toPx()), bar, CornerRadius(bar.height / 2))
                },
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                DiodeText(title, Diode.type.mono, Modifier.weight(1f))
                if (onStepBack != null) DiodeIconButton(DiodeGlyph.ChevronLeft, stringResource(R.string.diode_step_back), onStepBack)
                DiodeIconButton(DiodeGlyph.Close, close, onDismiss)
            }
            CompositionLocalProvider(LocalInSheet provides true) { content() }
        }
    }
}

/** Says what was just removed, and lets the user put it back. Without an [action], it only says why nothing happened. */
@Composable
fun BoxScope.UndoBar(visible: Boolean, message: String, action: String?, onUndo: () -> Unit) {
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
            if (action != null) Box(Modifier.heightIn(min = DiodeSpace.touch).clickable(onClick = onUndo).padding(horizontal = 14.dp), Alignment.Center) {
                DiodeText(action, Diode.type.body.copy(textDecoration = TextDecoration.Underline))
            }
        }
    }
}
