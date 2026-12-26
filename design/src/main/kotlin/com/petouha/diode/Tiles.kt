package com.petouha.diode

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.Placeable
import androidx.compose.ui.layout.layoutId
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/** The room a tile takes on the four-column grid. */
enum class TileSpan(internal val columns: Int, internal val rows: Int) {
    /** An action or a state, as an icon. */
    Round(1, 1),

    /** One short piece of information. */
    Pill(2, 1),

    /** A figure and its label, or a dial. */
    Square(2, 2),

    /** Full width, as tall as its content. */
    Banner(4, 0),
}

internal data class TileCell(val column: Int, val row: Int)

/** Puts tiles in the first free spot, row by row. Without [TileSpan.Banner]. */
internal fun packTiles(spans: List<TileSpan>): List<TileCell> {
    val taken = HashSet<TileCell>()
    return spans.map { span ->
        val spot = generateSequence(0) { it + 1 }
            .flatMap { row -> (0..4 - span.columns).asSequence().map { TileCell(it, row) } }
            .first { cell -> span.cellsFrom(cell).none { it in taken } }
        taken += span.cellsFrom(spot)
        spot
    }
}

private fun TileSpan.cellsFrom(cell: TileCell) =
    (0 until rows).flatMap { r -> (0 until columns).map { c -> TileCell(cell.column + c, cell.row + r) } }

object TileGridScope {
    internal fun Modifier.span(span: TileSpan) = layoutId(span)
}

/** Grid of tiles. A smaller tile fills a gap left by the previous ones. */
@Composable
fun TileGrid(modifier: Modifier = Modifier, content: @Composable TileGridScope.() -> Unit) {
    Layout({ TileGridScope.content() }, modifier.fillMaxWidth()) { measurables, constraints ->
        val gap = DiodeSpace.betweenCards.roundToPx()
        val width = constraints.maxWidth
        val cell = (width - 3 * gap) / 4
        fun length(cells: Int) = cells * cell + (cells - 1) * gap

        val placed = ArrayList<Triple<Placeable, Int, Int>>()
        var top = 0
        var index = 0
        while (index < measurables.size) {
            if (top > 0) top += gap
            val block = measurables.drop(index).takeWhile { it.layoutId != TileSpan.Banner }
            if (block.isEmpty()) {
                val banner = measurables[index].measure(Constraints(minWidth = width, maxWidth = width))
                placed += Triple(banner, 0, top)
                top += banner.height
                index++
                continue
            }
            val spans = block.map { it.layoutId as? TileSpan ?: TileSpan.Square }
            val cells = packTiles(spans)
            block.forEachIndexed { i, measurable ->
                val tile = measurable.measure(Constraints.fixed(length(spans[i].columns), length(spans[i].rows)))
                placed += Triple(tile, cells[i].column * (cell + gap), top + cells[i].row * (cell + gap))
            }
            top += length(cells.indices.maxOf { cells[it].row + spans[it].rows })
            index += block.size
        }
        layout(width, top) { placed.forEach { (tile, x, y) -> tile.placeRelative(x, y) } }
    }
}

/**
 * A tile shows a single idea.
 *
 * @param now a red dot in the corner: something is happening there right now.
 */
@Composable
fun TileGridScope.Tile(
    span: TileSpan,
    modifier: Modifier = Modifier,
    now: Boolean = false,
    shape: Shape = if (span == TileSpan.Round || span == TileSpan.Pill) DiodeShapes.round else DiodeShapes.card,
    onClick: (() -> Unit)? = null,
    content: @Composable BoxScope.() -> Unit,
) {
    val source = remember { MutableInteractionSource() }
    val click = if (onClick == null) {
        Modifier
    } else {
        Modifier.clickable(source, indication = null, role = Role.Button, onClick = onClick)
    }
    Box(
        modifier.span(span).pressFeedback(source, shape).clip(shape).background(Diode.colors.card).then(click),
        contentAlignment = if (span == TileSpan.Banner) Alignment.TopStart else Alignment.Center,
    ) {
        content()
        if (now) NowDot(Modifier.align(Alignment.TopEnd).padding(16.dp))
    }
}

@Composable
private fun NowDot(modifier: Modifier) {
    Box(modifier.size(8.dp).background(Diode.colors.signal, CircleShape))
}

/** Dot label at the top, the point of the tile at the bottom, empty space in between. */
@Composable
fun TileGridScope.FigureTile(label: String, value: String, note: String, now: Boolean = false, onClick: (() -> Unit)? = null) {
    Tile(TileSpan.Square, now = now, onClick = onClick) {
        Column(Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.SpaceBetween) {
            DotText(label)
            Column {
                DiodeValue(value, Diode.type.title, maxLines = 1, shrinks = true)
                DiodeText(note, Diode.type.support, color = Diode.colors.textMuted, maxLines = 1)
            }
        }
    }
}

/** A figure and two words, side by side. */
@Composable
fun TileGridScope.PillTile(value: String, note: String, onClick: (() -> Unit)? = null) {
    Tile(TileSpan.Pill, onClick = onClick) {
        Row(
            Modifier.padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            DiodeText(value, Diode.type.title)
            DiodeText(note, Diode.type.support)
        }
    }
}

enum class RoundTone {
    Rest,

    /** The main action. */
    Filled,

    /** A mode that is on. */
    Signal,
}

/** A round tile is always an action or a state, as an icon and without text. */
@Composable
fun TileGridScope.RoundTile(glyph: DiodeGlyph, label: String, tone: RoundTone = RoundTone.Rest, onClick: () -> Unit) {
    val colors = Diode.colors
    val (background, foreground) = when (tone) {
        RoundTone.Rest -> colors.card to colors.text
        RoundTone.Filled -> colors.filled to colors.onFilled
        RoundTone.Signal -> colors.signal to colors.onSignal
    }
    Tile(TileSpan.Round, Modifier.semantics { contentDescription = label }, onClick = onClick) {
        Box(Modifier.fillMaxSize().background(background), Alignment.Center) { DiodeIcon(glyph, size = 26.dp, color = foreground) }
    }
}

/**
 * A dial that counts steps: days, hours, seconds, tracks. One tick per step, and a red dot on the current one.
 * [value] goes from 1 to [total]; at 0, nothing has started and there is no red dot. Beyond 60 ticks, they merge.
 * [figure] replaces the number in the middle, for example to count what is left.
 */
@Composable
fun Dial(
    value: Int,
    total: Int,
    label: String,
    description: String,
    modifier: Modifier = Modifier,
    figure: String = value.toString(),
) {
    val colors = Diode.colors
    BoxWithConstraints(modifier.fillMaxSize().clearAndSetSemantics { contentDescription = description }, Alignment.Center) {
        val side: Dp = minOf(maxWidth, maxHeight)
        Canvas(Modifier.size(side)) {
            val unit = size.minDimension / 100f
            fun at(index: Int, radius: Float): Offset {
                val angle = 2 * PI * index / total - PI / 2
                return center + Offset((radius * unit * cos(angle)).toFloat(), (radius * unit * sin(angle)).toFloat())
            }
            repeat(total) { i ->
                val current = i == value - 1
                val color = if (current) colors.text else if (i < value) colors.outline else colors.control
                drawLine(color, at(i, if (current) 39f else 42f), at(i, 46f), (if (current) 2.4f else 1.6f) * unit, StrokeCap.Butt)
            }
            if (value in 1..total) drawCircle(colors.signal, 3.6f * unit, at(value - 1, 31f))
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            // The size follows the dial, not the phone's font setting: this is a drawing, and already large.
            val size = with(LocalDensity.current) { (side * 0.28f).toSp() }
            DiodeText(figure, Diode.type.display.copy(fontSize = size, lineHeight = size))
            DotText(label, maxPitch = side * 0.01f, color = colors.textMuted)
        }
    }
}
