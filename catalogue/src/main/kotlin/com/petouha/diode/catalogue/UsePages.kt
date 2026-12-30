package com.petouha.diode.catalogue

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.petouha.diode.*
import kotlinx.coroutines.delay

/** The same banner in every screen: only the figure, the parts and the words change. */
@Composable
fun TileGridScope.FigureBanner(
    figure: String,
    note: String,
    parts: List<DotPart>,
    total: Long,
    description: String,
    legend: List<Pair<DotTone, String>>,
    now: Boolean = false,
    over: Boolean = false,
    spokenFigure: String = figure,
) {
    Tile(TileSpan.Banner, now = now) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                DotText(
                    figure,
                    maxPitch = 9.dp,
                    color = if (over) Diode.colors.signalText else Diode.colors.text,
                    spokenText = spokenFigure,
                )
                DiodeText(note)
            }
            DotGrid(parts, total, description)
            // Past the total, every dot is red: the legend would describe states that are gone.
            if (!over) DotLegend(legend)
        }
    }
}

@Composable
fun ScreenTitle(text: String) = DiodeText(text, Diode.type.title, Modifier.padding(top = 20.dp, bottom = 4.dp))

private fun clock(seconds: Long) = "${seconds / 60}:${(seconds % 60).toString().padStart(2, '0')}"

/** Adds a second to [elapsed] every second, as long as it runs. Stops on its own at [total]. */
@Composable
private fun Ticking(running: Boolean, elapsed: Long, total: Long, onTick: (Long) -> Unit, onEnd: () -> Unit) {
    LaunchedEffect(running, elapsed) {
        if (!running) return@LaunchedEffect
        if (elapsed >= total) {
            onEnd()
        } else {
            delay(1000)
            onTick(elapsed + 1)
        }
    }
}

@Composable
fun BatteryPage() {
    var saver by remember { mutableStateOf(false) }
    val hoursLeft = if (saver) 13 else 9
    DiodeScaffold {
        ScreenTitle("Battery")
        TileGrid {
            FigureBanner(
                figure = "37%",
                note = "about $hoursLeft hours left",
                parts = listOf(DotPart(DotTone.Unlit, 59), DotPart(DotTone.Signal, 4)),
                total = 100,
                description = "37% left, 4% used in the last hour",
                legend = listOf(DotTone.Lit to "Left", DotTone.Signal to "Last hour", DotTone.Unlit to "Used"),
            )
            Tile(TileSpan.Square, shape = DiodeShapes.round) {
                Dial(15, 15 + hoursLeft, "hrs", "$hoursLeft hours left", figure = "$hoursLeft")
            }
            FigureTile("Screen", "3 h 12", "since the last charge")
        }
        DiodeSwitchRow("Power saver", saver, { saver = it })
        DiodeCard {
            GroupHeader("Apps", "41%", "of a full charge", progress = 0.41f) {}
            ValueRow("Maps", "18%") {}
            ValueRow("Camera", "14%") {}
            ValueRow("Music", "9%") {}
        }
        DiodeCard {
            GroupHeader("System", "22%", "of a full charge", progress = 0.22f) {}
            ValueRow("Screen", "16%") {}
            ValueRow("Network", "6%") {}
        }
    }
}

private const val ROUND = 25 * 60L

@Composable
fun TimerPage() {
    // Stopped at first: CI waits for a still image before it takes the screenshot.
    var running by remember { mutableStateOf(false) }
    var elapsed by remember { mutableLongStateOf(575) }
    val left = ROUND - elapsed
    Ticking(running, elapsed, ROUND, { elapsed = it }, { running = false })
    DiodeScaffold(
        bottomBar = {
            FloatingBar(
                listOf(BarItem(DiodeGlyph.Restart, "Start over") { elapsed = 0; running = false }),
                if (running) DiodeGlyph.Pause else DiodeGlyph.Play,
                if (running) "Pause" else "Start",
            ) { running = !running && left > 0 }
        },
    ) {
        ScreenTitle("Focus")
        TileGrid {
            FigureBanner(
                figure = clock(left),
                note = "left out of ${ROUND / 60} minutes",
                parts = listOf(DotPart(DotTone.Unlit, elapsed), DotPart(DotTone.Signal, if (left > 0) 1 else 0)),
                total = ROUND,
                description = "${elapsed / 60} minutes gone out of ${ROUND / 60}",
                legend = listOf(DotTone.Lit to "Left", DotTone.Signal to "Now", DotTone.Unlit to "Gone"),
                now = running,
            )
            Tile(TileSpan.Square, shape = DiodeShapes.round) {
                Dial((elapsed % 60).toInt(), 60, "sec", "${left % 60} seconds", figure = "${left % 60}")
            }
            FigureTile("Next", "5 min", "Break")
        }
        DiodeCard {
            GroupHeader("Today", "1 of 4", "Round 2 under way", progress = 0.25f) {}
            ValueRow("Focus", "25 min") {}
            ValueRow("Break", "5 min") {}
            ValueRow("Long break", "15 min", "After the last round") {}
        }
    }
}

private const val TRACK = 408L

@Composable
fun PlayerPage() {
    var playing by remember { mutableStateOf(false) }
    var position by remember { mutableLongStateOf(228) }
    val left = TRACK - position
    Ticking(playing, position, TRACK, { position = it }, { playing = false })
    DiodeScaffold(
        bottomBar = {
            FloatingBar(
                listOf(
                    BarItem(DiodeGlyph.Home, "Now playing", current = true) {},
                    BarItem(DiodeGlyph.Settings, "Settings") {},
                ),
                if (playing) DiodeGlyph.Pause else DiodeGlyph.Play,
                if (playing) "Pause" else "Play",
            ) { playing = !playing && left > 0 }
        },
    ) {
        ScreenTitle("Schism")
        TileGrid {
            FigureBanner(
                figure = clock(position),
                note = "out of ${clock(TRACK)}",
                parts = listOf(DotPart(DotTone.Unlit, left), DotPart(DotTone.Signal, if (position > 0) 1 else 0)),
                total = TRACK,
                description = "${clock(position)} played out of ${clock(TRACK)}",
                legend = listOf(DotTone.Lit to "Played", DotTone.Signal to "Now", DotTone.Unlit to "Left"),
                now = playing,
            )
            Tile(TileSpan.Square, shape = DiodeShapes.round) { Dial(5, 13, "of 13", "Track 5 of 13") }
            RoundTile(DiodeGlyph.Previous, "Back to the start") { position = 0 }
            RoundTile(DiodeGlyph.Next, "Skip 10 seconds") { position = (position + 10).coerceAtMost(TRACK) }
            PillTile("60%", "volume")
        }
        DiodeCard {
            GroupHeader("Up next", "8 tracks", "Lateralus, by TOOL") {}
            ValueRow("Parabol", "3:04") {}
            ValueRow("Parabola", "6:03") {}
            ValueRow("Ticks & Leeches", "8:10") {}
        }
    }
}
