package com.petouha.diode

import android.os.SystemClock
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/** 925 → “15:25”, 3725 → “1:02:05”. */
internal fun clock(seconds: Int): String {
    fun two(n: Int) = n.toString().padStart(2, '0')
    val (h, m, s) = Triple(seconds / 3600, seconds / 60 % 60, seconds % 60)
    return if (h > 0) "$h:${two(m)}:${two(s)}" else "$m:${two(s)}"
}

/** Follows the clock instead of counting its own ticks: it stays right after the app was left in the background. */
internal class Ticker(private val now: () -> Long) {
    private var zero = 0L
    private var expected = -1

    /** How long until [left] changes. A [left] set by the app, and not by the ticker, starts from now. */
    fun wait(left: Int): Long {
        if (left != expected) zero = now() + left * 1000L
        return (zero - now() - (left - 1) * 1000L).coerceAtLeast(0)
    }

    /** What is left now. Rounded up: a second under way is not over. */
    fun tick(): Int {
        expected = ((zero - now()).coerceAtLeast(0) + 999).div(1000).toInt()
        return expected
    }

    fun stop() {
        expected = -1
    }
}

/**
 * The time [left] out of [total], in seconds, in large dots and on a grid. While [running], it calls [onTick] every
 * second with what is left: keep it, and give it back as [left]. Then [onEnd] at zero, when a wave of light crosses the grid.
 * [label] is spoken before the time. Nothing runs once the screen is gone: an alarm is up to the app.
 */
@Composable
fun DiodeCountdown(
    total: Int,
    left: Int,
    running: Boolean,
    onTick: (Int) -> Unit,
    modifier: Modifier = Modifier,
    label: String = "",
    onEnd: () -> Unit = {},
) {
    val ticker = remember { Ticker(SystemClock::elapsedRealtime) }
    val flash = remember { Animatable(1f) }
    val scope = rememberCoroutineScope()
    val tick by rememberUpdatedState(onTick)
    val end by rememberUpdatedState(onEnd)
    LaunchedEffect(running, left) {
        if (!running || left <= 0) return@LaunchedEffect ticker.stop()
        var next: Int
        // The phone may wake up a millisecond early: giving back the same time would stop the countdown there.
        do {
            delay(ticker.wait(left).coerceAtLeast(1))
            next = ticker.tick()
        } while (next >= left)
        tick(next)
        if (next == 0) {
            end()
            // In its own scope: this effect starts over with the new time.
            scope.launch {
                flash.snapTo(0f)
                flash.animateTo(1f, tween(flashMillis(COLUMNS * ROWS), easing = LinearEasing))
            }
        }
    }
    val shown = left.coerceAtLeast(0)
    Column(modifier.fillMaxWidth().clearAndSetSemantics { contentDescription = "$label ${clock(shown)}".trim() }, Arrangement.spacedBy(16.dp)) {
        DotText(clock(shown), maxPitch = 9.dp)
        FlashingGrid(
            listOf(DotPart(DotTone.Unlit, (total - shown).toLong()), DotPart(DotTone.Signal, if (shown > 0) 1 else 0)),
            total.toLong(), Modifier, COLUMNS, ROWS,
        ) { flash.value }
    }
}

private const val COLUMNS = 20
private const val ROWS = 5
