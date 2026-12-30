package com.petouha.diode

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/**
 * Some outlines taken from nothing-os5-concepts, (c) 2026 Yehia Seyam, MIT license
 * (docs/licenses/nothing-os5-concepts-MIT.txt).
 */
enum class DiodeGlyph { Plus, Close, Check, Backspace, ChevronLeft, ChevronRight, Edit, Repeat, Home, ArrowUp, ArrowRight, Minus, Undo, Restart, Box, Settings, Play, Pause, Previous, Next, Chart, ChevronDown, ChevronUp, Menu }

/** Decorative on its own: the button that holds it says what it does. */
@Composable
fun DiodeIcon(glyph: DiodeGlyph, modifier: Modifier = Modifier, size: Dp = 22.dp, color: Color = Diode.colors.text) {
    Canvas(modifier.size(size)) {
        val u = this.size.minDimension / 24f
        fun line(x1: Float, y1: Float, x2: Float, y2: Float) =
            drawLine(color, Offset(x1 * u, y1 * u), Offset(x2 * u, y2 * u), strokeWidth = 1.9f * u, cap = StrokeCap.Round)
        fun poly(vararg pts: Float, close: Boolean = false) {
            val path = Path()
            path.moveTo(pts[0] * u, pts[1] * u)
            for (i in 2 until pts.size step 2) path.lineTo(pts[i] * u, pts[i + 1] * u)
            if (close) path.close()
            drawPath(path, color, style = Stroke(1.9f * u, cap = StrokeCap.Round, join = StrokeJoin.Round))
        }
        fun arc(left: Float, top: Float, diameter: Float, start: Float, sweep: Float) = drawArc(
            color, start, sweep, useCenter = false,
            topLeft = Offset(left * u, top * u), size = Size(diameter * u, diameter * u),
            style = Stroke(1.9f * u, cap = StrokeCap.Round),
        )
        when (glyph) {
            DiodeGlyph.Plus -> {
                line(12f, 5f, 12f, 19f); line(5f, 12f, 19f, 12f)
            }
            DiodeGlyph.Close -> {
                line(6.5f, 6.5f, 17.5f, 17.5f); line(17.5f, 6.5f, 6.5f, 17.5f)
            }
            DiodeGlyph.Check -> poly(5f, 12.5f, 10f, 17.5f, 19f, 7f)
            DiodeGlyph.Backspace -> {
                poly(9f, 6f, 20f, 6f, 20f, 18f, 9f, 18f, 3.5f, 12f, close = true)
                line(12f, 9.5f, 16.5f, 14.5f); line(16.5f, 9.5f, 12f, 14.5f)
            }
            DiodeGlyph.ChevronLeft -> poly(14.5f, 5.5f, 8f, 12f, 14.5f, 18.5f)
            DiodeGlyph.ChevronRight -> poly(9.5f, 5.5f, 16f, 12f, 9.5f, 18.5f)
            DiodeGlyph.ChevronDown -> poly(5.5f, 9.5f, 12f, 16f, 18.5f, 9.5f)
            DiodeGlyph.ChevronUp -> poly(5.5f, 14.5f, 12f, 8f, 18.5f, 14.5f)
            DiodeGlyph.Menu -> {
                line(4f, 7f, 20f, 7f); line(4f, 12f, 20f, 12f); line(4f, 17f, 20f, 17f)
            }
            DiodeGlyph.Home -> poly(4f, 11.5f, 12f, 5f, 20f, 11.5f, 20f, 19f, 4f, 19f, close = true)
            DiodeGlyph.ArrowUp -> {
                line(12f, 19f, 12f, 5f)
                poly(6f, 11f, 12f, 5f, 18f, 11f)
            }
            DiodeGlyph.ArrowRight -> {
                line(4f, 12f, 18f, 12f)
                poly(12.5f, 6f, 18.5f, 12f, 12.5f, 18f)
            }
            DiodeGlyph.Minus -> line(6f, 12f, 18f, 12f)
            DiodeGlyph.Undo -> {
                poly(8f, 5f, 4f, 9f, 8f, 13f)
                line(4f, 9f, 14f, 9f)
                arc(8.5f, 9f, 11f, -90f, 180f)
                line(14f, 20f, 11f, 20f)
            }
            DiodeGlyph.Restart -> {
                arc(5f, 5f, 14f, 0f, 270f)
                poly(15.5f, 2.5f, 12f, 5f, 14.5f, 8.5f)
            }
            DiodeGlyph.Box -> {
                poly(5f, 8f, 19f, 8f, 19f, 19f, 5f, 19f, close = true)
                poly(8f, 8f, 8f, 5f, 16f, 5f, 16f, 8f)
                line(12f, 11.5f, 12f, 15.5f)
            }
            DiodeGlyph.Settings -> {
                line(4f, 8f, 13f, 8f); line(17f, 8f, 20f, 8f); line(15f, 5.5f, 15f, 10.5f)
                line(4f, 16f, 7f, 16f); line(11f, 16f, 20f, 16f); line(9f, 13.5f, 9f, 18.5f)
            }
            DiodeGlyph.Play -> poly(8f, 5f, 19f, 12f, 8f, 19f, close = true)
            DiodeGlyph.Pause -> {
                line(9f, 5.5f, 9f, 18.5f); line(15f, 5.5f, 15f, 18.5f)
            }
            DiodeGlyph.Previous -> {
                poly(18f, 6f, 9f, 12f, 18f, 18f, close = true)
                line(6f, 6f, 6f, 18f)
            }
            DiodeGlyph.Next -> {
                poly(6f, 6f, 15f, 12f, 6f, 18f, close = true)
                line(18f, 6f, 18f, 18f)
            }
            DiodeGlyph.Chart -> {
                line(6f, 18.5f, 6f, 13f); line(12f, 18.5f, 12f, 5.5f); line(18f, 18.5f, 18f, 9.5f)
            }
            DiodeGlyph.Edit -> {
                poly(5f, 19f, 5.5f, 15f, 15.5f, 5f, 19f, 8.5f, 9f, 18.5f, close = true)
                line(13.5f, 7f, 17f, 10.5f)
            }
            DiodeGlyph.Repeat -> {
                poly(4.5f, 11f, 4.5f, 8f, 18f, 8f)
                poly(15f, 5f, 18f, 8f, 15f, 11f)
                poly(19.5f, 13f, 19.5f, 16f, 6f, 16f)
                poly(9f, 19f, 6f, 16f, 9f, 13f)
            }
        }
    }
}
